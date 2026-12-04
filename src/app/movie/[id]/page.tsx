"use client";

import { useEffect, useState, use } from "react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useRouter } from "next/navigation";
import { fetchAndCacheMovie, fetchWatchProviders } from "@/lib/tmdb";
import { getLanguageConfig, getRegionLabel, translate } from "@/lib/i18n";
import { db } from "@/lib/db-client";
import {
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  collection,
  getDocs,
} from "@/lib/store-client";
import dayjs from "dayjs";
import "dayjs/locale/tr";
import "dayjs/locale/en";
import relativeTime from "dayjs/plugin/relativeTime";
import { CalendarPlus } from "lucide-react";
import LogWatchModal from "@/components/pages/movie/LogWatchModal";
import MovieRecommendation from "@/components/pages/movie/MovieRecommendation";
import MovieHero from "@/components/pages/movie/MovieHero";
import PageLoading from "@/components/ui/PageLoading";
import WatchedActions from "@/components/pages/movie/WatchedActions";
import CastRow from "@/components/pages/movie/CastRow";
import TrailerButton from "@/components/pages/movie/TrailerButton";
import ProviderList from "@/components/pages/movie/ProviderList";
import RatingReview from "@/components/pages/movie/RatingReview";
import WatchHistory from "@/components/pages/movie/WatchHistory";
import FriendReviews, { type FriendReviewItem } from "@/components/pages/movie/FriendReviews";
import {
  addWatchEntry,
  normalizeRating,
  removeWatchEntryAt,
  sortWatchHistory,
  updateWatchEntry,
} from "@/lib/watch-history";
import {
  getUserMovieState,
  removeWishlistMovie,
  removeWatchedMovie,
  removeWatchLog,
  saveWatchLog,
  saveWishlistMovie,
  saveWatchedMovie,
} from "@/lib/user-lists";

dayjs.extend(relativeTime);

export default function MovieDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const movieId = unwrappedParams.id;
  const { user, loading: authLoading, language, region } = useAuth();
  const t = (key: string, values?: Record<string, any>) => translate(language, key, values);
  const { friends } = useAppData();
  const router = useRouter();

  const [movie, setMovie] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState("");
  const [reviewSpoiler, setReviewSpoiler] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logModal, setLogModal] = useState<{ mode: "add" } | { mode: "edit-date"; index: number; ts: number | null } | null>(null);
  const [showRecommendModal, setShowRecommendModal] = useState(false);
  const [providers, setProviders] = useState<any>(null);
  const [providersLoading, setProvidersLoading] = useState(true);
  const [providersError, setProvidersError] = useState(false);
  const [customLists, setCustomLists] = useState<{ id: string; name: string }[]>([]);
  const [memberListIds, setMemberListIds] = useState<string[]>([]);
  const [friendReviews, setFriendReviews] = useState<FriendReviewItem[]>([]);
  const [friendReviewsLoading, setFriendReviewsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState("");
  const [recommendationStatus, setRecommendationStatus] = useState("");

  // ─── Data loading ───
  useEffect(() => {
    if (!authLoading && user === null) {
      router.push("/login");
      return;
    }
    if (!user) return;

    let cancelled = false;
    const loadData = async () => {
      setLoading(true);
      setLoadError(false);
      setUserData(null);
      setReview("");
      setReviewSpoiler(false);
      setProvidersLoading(true);
      setProvidersError(false);
      setFriendReviewsLoading(true);

      try {
        const languageConfig = getLanguageConfig(language);
        const [movieResult, providerResult, stateResult, listsResult, reviewsResult] = await Promise.allSettled([
          fetchAndCacheMovie(movieId, languageConfig.tmdb, region),
          fetchWatchProviders(movieId, region),
          getUserMovieState(user.uid, movieId),
          getDocs(collection(db, "users", user.uid, "lists")),
          fetch(`/api/movies/${encodeURIComponent(movieId)}/reviews`).then((r) => (r.ok ? r.json() : { items: [] })),
        ]);
        if (cancelled) return;

        if (movieResult.status === "rejected" || !movieResult.value) {
          setLoadError(true);
          setMovie(null);
          return;
        }

        setMovie(movieResult.value);
        setProviders(providerResult.status === "fulfilled" ? providerResult.value : null);
        setProvidersError(providerResult.status === "rejected" || providerResult.value === null);

        const currentState = stateResult.status === "fulfilled" ? stateResult.value : null;
        if (currentState) {
          const sortedHistory = sortWatchHistory(currentState.watchHistory || []);
          setUserData({
            ...currentState,
            rating: normalizeRating(currentState.rating),
            watchHistory: sortedHistory,
          });
          setReview(currentState.review || "");
          setReviewSpoiler(Boolean(currentState.reviewSpoiler));
        }

        const listDocs = listsResult.status === "fulfilled" ? listsResult.value.docs : [];
        const custom = listDocs
          .map((listDoc) => ({ id: listDoc.id, ...listDoc.data() } as { id: string; name: string; type?: string }))
          .filter((list) => list.type === "custom");
        setCustomLists(custom);

        if (custom.length) {
          const memberships = await Promise.all(
            custom.map(async (list) => {
              const snap = await getDoc(doc(db, "users", user.uid, "lists", list.id, "movies", movieId));
              return snap.exists() ? list.id : null;
            }),
          );
          if (!cancelled) setMemberListIds(memberships.filter((id): id is string => Boolean(id)));
        } else {
          setMemberListIds([]);
        }

        if (reviewsResult.status === "fulfilled" && Array.isArray(reviewsResult.value?.items)) {
          setFriendReviews(reviewsResult.value.items);
        } else {
          setFriendReviews([]);
        }
      } catch (error) {
        console.error("Failed to load movie page", error);
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setProvidersLoading(false);
          setFriendReviewsLoading(false);
        }
      }
    };

    void loadData();
    return () => { cancelled = true; };
  }, [user, authLoading, movieId, router, language, region]);

  // ─── Watch history and status CRUD ───
  const runAction = async (action: () => Promise<void>) => {
    setSaving(true);
    setActionError("");
    try {
      await action();
    } catch (error) {
      console.error("Movie action failed", error);
      setActionError(language === "tr" ? "Kaydedilemedi. Lütfen tekrar dene." : "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogWatch = async (payload: { ts: number | null; rating: number | null; review: string; reviewSpoiler: boolean }) => {
    if (!user || !movie) return;
    setLogModal(null);
    await runAction(async () => {
      const addedAt = userData?.addedAt || Date.now();
      const { watchHistory, watchedAt } = addWatchEntry(userData?.watchHistory || [], payload.ts);
      const nextRating = normalizeRating(payload.rating);
      const nextReview = payload.review;
      const nextSpoiler = Boolean(payload.reviewSpoiler);
      const newData = {
        title: movie.title,
        posterPath: movie.posterPath,
        status: "watched",
        watchedAt,
        watchHistory,
        rating: nextRating,
        review: nextReview,
        reviewSpoiler: nextSpoiler,
        addedAt,
        isWatched: true,
      };
      await Promise.all([
        removeWishlistMovie(user.uid, movieId),
        saveWatchedMovie(user.uid, movieId, { title: movie.title, posterPath: movie.posterPath, addedAt }),
        saveWatchLog(user.uid, movieId, newData),
      ]);
      setUserData(newData);
      setReview(nextReview);
      setReviewSpoiler(nextSpoiler);
    });
  };

  const handleEditWatchDate = async (index: number, ts: number | null) => {
    if (!user || !userData) return;
    setLogModal(null);
    await runAction(async () => {
      const { watchHistory, watchedAt } = updateWatchEntry(userData.watchHistory || [], index, ts);
      const newData = { ...userData, watchHistory, watchedAt };
      await saveWatchLog(user.uid, movieId, newData);
      setUserData(newData);
    });
  };

  const updateStatus = async (newStatus: "wishlist") => {
    if (!user || !movie || newStatus !== "wishlist") return;
    const wishlistData = { title: movie.title, posterPath: movie.posterPath, status: "wishlist", addedAt: userData?.addedAt || Date.now() };
    await Promise.all([
      saveWishlistMovie(user.uid, movieId, wishlistData),
      removeWatchedMovie(user.uid, movieId),
      saveWatchLog(user.uid, movieId, { ...wishlistData, isWatched: false, watchHistory: [] }),
    ]);
    setUserData({ ...wishlistData, status: "wishlist", isWatched: false, watchHistory: [] });
  };

  const removeMovie = async () => {
    if (!user) return;
    await Promise.all([
      removeWishlistMovie(user.uid, movieId),
      removeWatchedMovie(user.uid, movieId),
      removeWatchLog(user.uid, movieId),
    ]);
    setUserData(null);
    setReview("");
    setReviewSpoiler(false);
  };

  const removeWatchEntry = async (idx: number) => {
    if (!user || !userData) return;
    const { watchHistory, watchedAt } = removeWatchEntryAt(userData.watchHistory || [], idx);
    const hasHistory = watchHistory.length > 0;
    const newData = {
      ...userData,
      watchHistory,
      watchedAt,
      status: hasHistory ? "watched" : null,
      isWatched: hasHistory,
    };
    if (hasHistory) {
      await saveWatchLog(user.uid, movieId, newData);
    } else {
      await Promise.all([removeWatchedMovie(user.uid, movieId), saveWatchLog(user.uid, movieId, newData)]);
    }
    setUserData(hasHistory ? newData : null);
  };

  // ─── Rating and review CRUD ───
  const updateRating = async (rating: number | null) => {
    if (!user || !userData) return;
    const nextRating = normalizeRating(rating);
    const newData = { ...userData, rating: nextRating };
    await saveWatchLog(user.uid, movieId, newData);
    setUserData(newData);
  };

  const saveReview = async () => {
    if (!user || !userData) return;
    const newData = { ...userData, review, reviewSpoiler };
    await saveWatchLog(user.uid, movieId, newData);
    setUserData(newData);
  };

  // ─── Recommendation & custom lists CRUD ───
  const recommendMovie = async (friendUid: string) => {
    const response = await fetch("/api/recommendations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ recipientId: friendUid, movieId }),
    });
    if (!response.ok) {
      setShowRecommendModal(false);
      throw new Error("Recommendation failed");
    }
    const result = await response.json();
    setRecommendationStatus(
      result.alreadySent
        ? (language === "tr" ? "Bu filmi bu arkadaşına zaten önerdin." : "You already recommended this film to this friend.")
        : (language === "tr" ? "Film önerin gönderildi." : "Your recommendation was sent."),
    );
    setShowRecommendModal(false);
  };

  const toggleCustomList = async (listId: string, inList: boolean) => {
    if (!user || !movie) return;
    const ref = doc(db, "users", user.uid, "lists", listId, "movies", movieId);
    if (inList) {
      await deleteDoc(ref);
      setMemberListIds((prev) => prev.filter((id) => id !== listId));
    } else {
      await setDoc(ref, {
        movieId,
        title: movie.title,
        posterPath: movie.posterPath,
        addedAt: Date.now(),
      }, { merge: true });
      setMemberListIds((prev) => (prev.includes(listId) ? prev : [...prev, listId]));
    }
  };

  if (authLoading || !user || loading) return <PageLoading />;
  if (loadError || !movie) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-5 text-center">
        <p className="text-xs font-medium text-accent">SHADE</p>
        <h1 className="mt-3 font-syne text-2xl font-medium text-text">
          {loadError ? (language === "tr" ? "Film bilgisi yüklenemedi" : "Movie details could not be loaded") : t("movie.notFound")}
        </h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted">
          {language === "tr" ? "Bağlantını kontrol edip tekrar deneyebilir veya önceki sayfaya dönebilirsin" : "Check your connection and try again, or return to the previous page"}
        </p>
        <button type="button" onClick={() => router.back()} className="mt-5 min-h-10 rounded-[10px] border border-border px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-accent/50">
          {t("common.back")}
        </button>
      </main>
    );
  }

  const watchHistory = userData?.watchHistory || [];
  const tr = language !== "en";

  return (
    <div className="min-h-full bg-bg pb-10 text-text">
      {logModal && (
        <LogWatchModal
          key={logModal.mode === "edit-date" ? `edit-${logModal.index}-${logModal.ts ?? "none"}` : "add"}
          open={Boolean(logModal)}
          mode={logModal.mode}
          movieTitle={movie.title}
          language={language}
          initialTs={logModal.mode === "edit-date" ? logModal.ts : null}
          initialRating={userData?.rating ?? null}
          initialReview={review}
          initialSpoiler={reviewSpoiler}
          saving={saving}
          onClose={() => setLogModal(null)}
          onConfirmAdd={handleLogWatch}
          onConfirmEditDate={(ts) =>
            logModal.mode === "edit-date"
              ? handleEditWatchDate(logModal.index, ts)
              : Promise.resolve()
          }
        />
      )}

      <MovieRecommendation
        open={showRecommendModal}
        friends={friends}
        movieTitle={movie.title}
        onClose={() => setShowRecommendModal(false)}
        onSelect={(friendUid: string) => runAction(() => recommendMovie(friendUid))}
        t={t}
      />

      <MovieHero
        movie={movie}
        userStatus={userData?.status}
        userRating={userData?.status === "watched" ? userData?.rating : null}
        watchCount={watchHistory.length}
        onBack={() => router.back()}
        t={t}
      />

      <main className="mx-auto max-w-[1440px] px-4 pb-8 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(310px,1fr)] lg:gap-8">
          <div className="min-w-0 space-y-5">
            <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="movie-overview-heading">
              <p className="mb-1.5 text-xs font-medium text-accent">{tr ? "Hikâye" : "The story"}</p>
              <h2 id="movie-overview-heading" className="font-syne text-xl font-medium text-text">{t("movie.overview")}</h2>
              <p className="mt-3 max-w-4xl text-sm leading-7 text-muted sm:text-base">{movie.overview || t("movie.missingOverview")}</p>
            </section>

            {userData?.status === "watched" ? (
              <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6" aria-label={t("movie.rating")}>
                <RatingReview
                  userData={userData}
                  language={language}
                  review={review}
                  reviewSpoiler={reviewSpoiler}
                  saving={saving}
                  onRating={(rating) => runAction(() => updateRating(rating))}
                  onReviewChange={setReview}
                  onReviewSpoilerChange={setReviewSpoiler}
                  onSaveReview={() => runAction(saveReview)}
                  t={t}
                />
                <WatchHistory
                  history={watchHistory}
                  language={language}
                  onAdd={() => setLogModal({ mode: "add" })}
                  onEdit={(index) => setLogModal({ mode: "edit-date", index, ts: watchHistory[index]?.ts ?? null })}
                  onRemove={(index) => runAction(() => removeWatchEntry(index))}
                  t={t}
                />
              </section>
            ) : (
              <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-border bg-surface/60 p-5 sm:p-6">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-accent">{tr ? "Günlük" : "Log"}</p>
                  <p className="mt-1 text-sm text-muted">
                    {tr
                      ? "Bu filmi izlediysen tarih seçip puan ve not ekleyebilirsin."
                      : "Watched this film? Log a date along with your rating and notes."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLogModal({ mode: "add" })}
                  className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-border bg-surface-2 px-4 text-xs font-medium text-text transition-colors hover:border-accent/50 hover:text-accent"
                >
                  <CalendarPlus size={15} aria-hidden="true" />
                  <span>{tr ? "İzleme Kaydı Ekle" : "Log watch"}</span>
                </button>
              </section>
            )}

            <FriendReviews
              movieId={movieId}
              items={friendReviews}
              loading={friendReviewsLoading}
              language={language}
            />

            {movie.cast?.length > 0 && (
              <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <CastRow cast={movie.cast} t={t} />
              </section>
            )}

            {movie.trailer && (
              <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <TrailerButton trailer={movie.trailer} t={t} />
              </section>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6">
            <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
              <WatchedActions
                userData={userData}
                language={language}
                saving={saving}
                onOpenLogModal={() => setLogModal({ mode: "add" })}
                onUpdateStatus={(status) => runAction(() => updateStatus(status))}
                onRemove={() => runAction(removeMovie)}
                onRecommend={() => setShowRecommendModal(true)}
                onRatingFocus={() => document.getElementById("movie-rating")?.scrollIntoView({ behavior: "smooth", block: "center" })}
                customLists={customLists}
                memberListIds={memberListIds}
                onToggleCustomList={(listId, inList) => runAction(() => toggleCustomList(listId, inList))}
                t={t}
              />
              {recommendationStatus && <p role="status" className="mt-3 text-sm text-accent">{recommendationStatus}</p>}
              {actionError && <p role="alert" className="mt-3 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs leading-5 text-danger">{actionError}</p>}
            </section>

            <section className="rounded-2xl border border-border bg-surface px-4 shadow-sm sm:px-5">
              <ProviderList
                providers={providers}
                loading={providersLoading}
                error={providersError}
                regionLabel={getRegionLabel(region, language)}
                t={t}
              />
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
