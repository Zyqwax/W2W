"use client";

import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, use } from "react";
import { db } from "@/lib/db-client";
import {
  doc,
  getDoc,
  collection,
  query,
  onSnapshot,
  setDoc,
  deleteDoc,
  serverTimestamp,
  notifyDataChanged,
  where,
} from "@/lib/store-client";
import PublicProfileView, {
  PublicProfileLoading,
  PublicProfileNotFound,
} from "@/components/pages/public-profile/PublicProfileView";
import { fetchAndCacheMovies } from "@/lib/tmdb";
import { getLanguageConfig, translate } from "@/lib/i18n";
import { generateListId } from "@/lib/user-lists";
import type { TvLibraryItem } from "@/lib/tv";

function PublicProfileContent(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const targetUid = params.id;
  const searchParams = useSearchParams();
  const { user, loading: authLoading, language, region } = useAuth();
  const isPreview = searchParams.get("preview") === "1" && user?.uid === targetUid;
  const { movies: myMovies, moviesLoading, watchedMovieIds, listMovies } = useAppData();
  const router = useRouter();
  const [targetUser, setTargetUser] = useState(null);
  const [isFriend, setIsFriend] = useState(false);
  const [requestStatus, setRequestStatus] = useState("loading");
  const [loading, setLoading] = useState(true);
  const [publicLists, setPublicLists] = useState([]);
  const [localizedListMovies, setLocalizedListMovies] = useState({});
  const [rawPublicListMovies, setRawPublicListMovies] = useState({});
  const [targetSeries, setTargetSeries] = useState<TvLibraryItem[]>([]);
  const [seriesLoading, setSeriesLoading] = useState(true);
  const [mySeries, setMySeries] = useState<TvLibraryItem[]>([]);
  const [mySeriesLoading, setMySeriesLoading] = useState(true);
  const [targetReviews, setTargetReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const publicWatchedMovies = useMemo(() => rawPublicListMovies["watched"] || [], [rawPublicListMovies]);
  const publicWatchedIds = useMemo(() => new Set(publicWatchedMovies.map((movie) => String(movie.id))), [publicWatchedMovies]);
  const [copyingListId, setCopyingListId] = useState(null);
  const [copyStatus, setCopyStatus] = useState({ id: null, state: "idle" });
  const viewerWatchedSet = useMemo(() => new Set((watchedMovieIds || []).map((movieId) => String(movieId))), [watchedMovieIds]);
  const viewerListSet = useMemo(() => new Set([
    ...(myMovies || []).map((movie) => String(movie.id)),
    ...Object.values(listMovies || {}).flat().map((movie) => String(movie.id)),
  ]), [listMovies, myMovies]);
  const visiblePublicLists = useMemo(() => {
    const rank = (id: string) => (id === "watched" ? 0 : id === "wishlist" ? 1 : 2);
    return [...publicLists].sort((a, b) => rank(a.id) - rank(b.id));
  }, [publicLists]);

  const publicListMovies = useMemo(() => Object.fromEntries(
    Object.entries(localizedListMovies).map(([listId, movies]: [string, any[]]) => [listId, movies.map((movie) => ({
      ...movie,
      ownerWatched: publicWatchedIds.has(String(movie.id)),
      viewerWatched: viewerWatchedSet.has(String(movie.id)),
      inViewerList: viewerListSet.has(String(movie.id)),
    }))]),
  ), [localizedListMovies, publicWatchedIds, viewerWatchedSet, viewerListSet]);

  // ── Authentication and subscriptions ────────────────────────────────────
  useEffect(() => {
    if (authLoading) return;
    if (user === null) {
      router.push("/login");
      return;
    }
    if (user && user.uid === targetUid && !isPreview) {
      router.replace("/profile");
      return;
    }
    if (user && targetUid) {
      const fetchUser = async () => {
        try {
          const userDoc = await getDoc(doc(db, "users", targetUid));
          setTargetUser(userDoc.exists() ? userDoc.data() : false);
        } catch (error) {
          console.error("Error fetching user:", error);
          setTargetUser(false);
        }
      };
      fetchUser();
      let active = true;
      fetch(`/api/tv?action=library&ownerId=${encodeURIComponent(targetUid)}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((rows) => { if (active) setTargetSeries(rows); })
        .catch(() => { if (active) setTargetSeries([]); })
        .finally(() => { if (active) setSeriesLoading(false); });

      let unsubscribeFriend: (() => void) | undefined;
      if (isPreview) {
        Promise.resolve().then(() => {
          if (active) {
            setLoading(false);
            setMySeriesLoading(false);
          }
        });
      } else {
        fetch("/api/tv?action=library")
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then((rows) => { if (active) setMySeries(rows); })
          .catch(() => { if (active) setMySeries([]); })
          .finally(() => { if (active) setMySeriesLoading(false); });
        fetch("/api/friend-requests").then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then((data) => {
          if (active) setRequestStatus(data.incoming.some((item) => item.senderId === targetUid) ? "incoming" : data.outgoing.includes(targetUid) ? "outgoing" : "none");
        }).catch(() => { if (active) setRequestStatus("error"); });

        const friendRef = doc(db, "users", user.uid, "friends", targetUid);
        unsubscribeFriend = onSnapshot(friendRef, (docSnap) => {
          setIsFriend(docSnap.exists());
          setLoading(false);
        });
      }
      const publicListsQ = query(
        collection(db, "users", targetUid, "lists"),
        where("visibility", "==", "public"),
      );
      const listMovieUnsubscribes = new Map();
      const unsubscribePublicLists = onSnapshot(publicListsQ, (snapshot) => {
        const nextLists = snapshot.docs.map((listDoc) => ({ id: listDoc.id, ...listDoc.data() }));
        setPublicLists(nextLists);
        listMovieUnsubscribes.forEach((unsubscribe) => unsubscribe());
        listMovieUnsubscribes.clear();
        nextLists.forEach((list) => {
          const unsubscribeMovies = onSnapshot(
            collection(db, "users", targetUid, "lists", list.id, "movies"),
            (movieSnapshot) => {
              setRawPublicListMovies((current) => ({
                ...current,
                [list.id]: movieSnapshot.docs.map((movieDoc) => ({ id: movieDoc.id, ...movieDoc.data() })),
              }));
            },
          );
          listMovieUnsubscribes.set(list.id, unsubscribeMovies);
        });
      });
      return () => {
        active = false;
        unsubscribeFriend?.();
        unsubscribePublicLists();
        listMovieUnsubscribes.forEach((unsubscribe) => unsubscribe());
      };
    }
  }, [user, authLoading, router, targetUid, isPreview]);

  useEffect(() => {
    let active = true;
    const { tmdb } = getLanguageConfig(language);
    const loadedLists = visiblePublicLists.filter((list) => Object.prototype.hasOwnProperty.call(rawPublicListMovies, list.id));
    const ids = loadedLists.flatMap((list) => rawPublicListMovies[list.id].map((movie) => movie.movieId || movie.id));
    fetchAndCacheMovies(ids, tmdb, region).then((localized) => {
      if (!active) return;
      setLocalizedListMovies(Object.fromEntries(loadedLists.map((list) => [list.id,
        rawPublicListMovies[list.id].map((movie) => {
          const id = String(movie.movieId || movie.id);
          return { ...movie, ...(localized.get(id) || {}), id };
        }),
      ])));
    });
    return () => { active = false; };
  }, [language, rawPublicListMovies, region, visiblePublicLists]);

  useEffect(() => {
    if (!user || !targetUid) return undefined;
    let active = true;
    fetch(`/api/users/${encodeURIComponent(targetUid)}/reviews?lang=${encodeURIComponent(language)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => { if (active) setTargetReviews(Array.isArray(data?.items) ? data.items : []); })
      .catch(() => { if (active) setTargetReviews([]); })
      .finally(() => { if (active) setReviewsLoading(false); });
    return () => { active = false; };
  }, [user, targetUid, language]);

  // ── Controller actions ─────────────────────────────────────────────────
  const handleToggleFriend = async () => {
    try {
      if (isFriend) {
        await deleteDoc(doc(db, "users", user.uid, "friends", targetUid));
        setIsFriend(false);
        setRequestStatus("none");
      } else {
        const action = requestStatus === "incoming" ? "accept" : requestStatus === "outgoing" ? "cancel" : "send";
        const response = await fetch("/api/friend-requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId: targetUid, action }) });
        if (!response.ok) throw new Error("Friend request failed");
        const result = await response.json();
        setRequestStatus(result.status);
        if (result.status === "friends") setIsFriend(true);
        notifyDataChanged();
      }
    } catch (error) {
      console.error("Error toggling friend:", error);
      alert("Bir hata oluştu.");
    }
  };

  const handleCopyList = async (list) => {
    if (!user || copyingListId) return;
    setCopyingListId(list.id);
    setCopyStatus({ id: list.id, state: "saving" });
    try {
      const copiedListId = generateListId();
      const sourceMovies = list.id === "watched" ? publicWatchedMovies : rawPublicListMovies[list.id] || [];
      const sourceName = list.name || (list.id === "wishlist" ? "Wishlist" : "Liste");
      await setDoc(doc(db, "users", user.uid, "lists", copiedListId), {
        id: copiedListId,
        name: `${sourceName} (kopya)`,
        type: "custom",
        visibility: "private",
        showOnHome: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        schemaVersion: 1,
      });
      await Promise.all(sourceMovies.map(async (movie) => {
        const { id: sourceDocumentId, ...movieData } = movie;
        const movieId = String(movie.movieId || sourceDocumentId);
        if (!movieId) return;
        await setDoc(doc(db, "users", user.uid, "lists", copiedListId, "movies", movieId), {
          ...movieData,
          movieId,
          addedAt: movie.addedAt || Date.now(),
        }, { merge: true });
      }));
      setCopyStatus({ id: list.id, state: "saved" });
    } catch (error) {
      console.error("Error copying public list:", error);
      setCopyStatus({ id: list.id, state: "error" });
    } finally {
      setCopyingListId(null);
    }
  };

  // ── Loading and not-found states ────────────────────────────────────────
  const t = (key: string, values?: Record<string, any>) => translate(language, key, values);
  if (authLoading || !user || loading) return <PublicProfileLoading />;
  if (targetUser === false) return <PublicProfileNotFound t={t} />;
  if (!targetUser) return null;

  // ── Presentational view ─────────────────────────────────────────────────
  return (
    <PublicProfileView
      targetUser={targetUser}
      isFriend={isFriend}
      isPreview={isPreview}
      requestStatus={requestStatus}
      language={language}
      targetUid={targetUid}
      ownerName={targetUser.displayName}
      onBack={() => router.back()}
      onToggleFriend={handleToggleFriend}
      onCopyList={handleCopyList}
      copyingListId={copyingListId}
      copyStatus={copyStatus}
      t={t}
      publicLists={visiblePublicLists}
      publicListMovies={publicListMovies}
      reviews={targetReviews}
      reviewsLoading={reviewsLoading}
      series={targetSeries}
      seriesLoading={seriesLoading}
      mySeries={mySeries}
      mySeriesLoading={mySeriesLoading}
      myMovies={myMovies}
      moviesLoading={moviesLoading}
    />
  );
}

export default function PublicProfilePage(props: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PublicProfileLoading />}>
      <PublicProfileContent params={props.params} />
    </Suspense>
  );
}
