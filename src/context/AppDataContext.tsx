"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { db } from "@/lib/db-client";
import { collection, query, onSnapshot, type Unsubscribe } from "@/lib/store-client";
import { useAuth } from "@/context/AuthContext";
import { fetchAndCacheMovies } from "@/lib/tmdb";
import { getLanguageConfig } from "@/lib/i18n";
import { ensureDefaultLists } from "@/lib/user-lists";
import type { AppDataContextType, Movie, Friend, UserList } from "@/types";

const APPDATA_CACHE_PREFIX = "w2w_appdata_v1:";
const APPDATA_CACHE_TTL_MS = 15 * 60 * 1000;

type CachedAppData = {
  movies: Movie[];
  lists: UserList[];
  listMovies: Record<string, Movie[]>;
  watchedMovieIds: (string | number)[];
};

function readCachedAppData(key: string): CachedAppData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${APPDATA_CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.expiresAt !== "number" || parsed.expiresAt <= Date.now() || !parsed.data) {
      return null;
    }
    const data = parsed.data;
    if (!Array.isArray(data.movies) || !Array.isArray(data.lists)) return null;
    return {
      movies: data.movies,
      lists: data.lists,
      listMovies: data.listMovies && typeof data.listMovies === "object" ? data.listMovies : {},
      watchedMovieIds: Array.isArray(data.watchedMovieIds) ? data.watchedMovieIds : [],
    };
  } catch {
    return null;
  }
}

function writeCachedAppData(key: string, data: CachedAppData) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${APPDATA_CACHE_PREFIX}${key}`,
      JSON.stringify({ expiresAt: Date.now() + APPDATA_CACHE_TTL_MS, data }),
    );
  } catch {
    // Ignore storage quota or private mode errors.
  }
}

const AppDataContext = createContext<AppDataContextType>({
  movies: undefined,
  friends: [],
  moviesLoading: true,
  friendsLoading: true,
  lists: [],
  listMovies: {},
  watchedMovieIds: [],
});

export const useAppData = () => useContext(AppDataContext);

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading, language, region } = useAuth();
  const [movies, setMovies] = useState<Movie[] | undefined>(undefined);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [moviesLoading, setMoviesLoading] = useState(true);
  const [friendsLoading, setFriendsLoading] = useState(true);
  const [lists, setLists] = useState<UserList[]>([]);
  const [listMovies, setListMovies] = useState<Record<string, Movie[]>>({});
  const [watchedMovieIds, setWatchedMovieIds] = useState<(string | number)[]>([]);

  // Keep refs to unsubscribe functions so we don't re-create listeners unnecessarily
  const unsubMoviesRef = useRef<(() => void) | null>(null);
  const unsubFriendsRef = useRef<Unsubscribe | null>(null);
  const currentSubscriptionRef = useRef<string | null>(null);
  const listMovieUnsubsRef = useRef<Map<string, Unsubscribe>>(new Map());
  const watchLogRef = useRef<Map<string, any>>(new Map());
  const ensuredListsUidRef = useRef<string | null>(null);
  const hasLiveDataRef = useRef(false);

  useEffect(() => {
    if (authLoading) return;

    // If no user (logged out), clear everything and unsubscribe
    if (!user) {
      if (unsubMoviesRef.current) {
        unsubMoviesRef.current();
        unsubMoviesRef.current = null;
      }
      if (unsubFriendsRef.current) {
        unsubFriendsRef.current();
        unsubFriendsRef.current = null;
      }
      listMovieUnsubsRef.current.forEach((unsubscribe) => unsubscribe());
      listMovieUnsubsRef.current.clear();
      watchLogRef.current = new Map();
      ensuredListsUidRef.current = null;
      hasLiveDataRef.current = false;
      const timeoutId = setTimeout(() => {
        setMovies(undefined);
        setFriends([]);
        setMoviesLoading(true);
        setFriendsLoading(true);
        setLists([]);
        setListMovies({});
        setWatchedMovieIds([]);
      }, 0);
      currentSubscriptionRef.current = null;
      return () => clearTimeout(timeoutId);
    }

    // Re-subscribe when the locale changes so cached movie metadata is localized.
    const subscriptionKey = `${user.uid}:${language}:${region}`;
    if (subscriptionKey === currentSubscriptionRef.current) return;
    currentSubscriptionRef.current = subscriptionKey;
    hasLiveDataRef.current = false;

    // Clean up any previous listeners (e.g. after account switch or locale change)
    if (unsubMoviesRef.current) unsubMoviesRef.current();
    if (unsubFriendsRef.current) unsubFriendsRef.current();
    listMovieUnsubsRef.current.forEach((unsubscribe) => unsubscribe());
    listMovieUnsubsRef.current.clear();
    watchLogRef.current = new Map();

    // Combine wishlist movies and watchLog items so that profile and home see both wishlist and watched items
    const wishlistQ = query(collection(db, "users", user.uid, "lists", "wishlist", "movies"));
    const watchLogQ = query(collection(db, "users", user.uid, "watchLog"));
    let active = true;
    const cached = readCachedAppData(subscriptionKey);
    queueMicrotask(() => {
      if (!active || hasLiveDataRef.current) return;
      if (cached) {
        setMovies(cached.movies);
        setLists(cached.lists);
        setListMovies(cached.listMovies);
        setWatchedMovieIds(cached.watchedMovieIds);
        setMoviesLoading(false);
      } else {
        setMoviesLoading(true);
      }
    });
    let savedWishlistMovies: any[] = [];
    let watchLog = new Map<string, any>();
    let wishlistLoaded = false;
    let watchLogLoaded = false;
    const { tmdb } = getLanguageConfig(language);
    const refreshMovies = async () => {
      if (!wishlistLoaded || !watchLogLoaded) return;
      // Gather unique movie IDs from wishlist and watchLog
      const allMovieMap = new Map<string, any>();
      savedWishlistMovies.forEach((m) => {
        allMovieMap.set(String(m.id), { ...m, status: "wishlist" });
      });
      watchLog.forEach((log, movieId) => {
        const idStr = String(movieId);
        const existing = allMovieMap.get(idStr);
        if (log?.isWatched) {
          allMovieMap.set(idStr, { ...(existing || {}), ...log, id: idStr, status: "watched", isWatched: true });
        } else if (existing) {
          allMovieMap.set(idStr, { ...existing, ...log, id: idStr, isWatched: false });
        }
      });

      const movieEntries = Array.from(allMovieMap.values());
      const localizedById = await fetchAndCacheMovies(movieEntries.map((movie) => movie.id), tmdb, region);
      const localizedMovies = movieEntries.map((movieItem) => ({ ...movieItem, ...(localizedById.get(String(movieItem.id)) || {}) }));
      if (!active) return;
      hasLiveDataRef.current = true;
      setMovies(localizedMovies);
      setMoviesLoading(false);
    };
    const unsubWishlist = onSnapshot(wishlistQ, (snapshot) => {
      wishlistLoaded = true;
      savedWishlistMovies = snapshot.docs.map((movieDoc) => ({ id: movieDoc.id, ...movieDoc.data() }));
      refreshMovies();
    }, () => { wishlistLoaded = true; refreshMovies(); });
    const unsubWatchLog = onSnapshot(watchLogQ, (snapshot) => {
      watchLogLoaded = true;
      watchLog = new Map(snapshot.docs.map((logDoc) => [logDoc.id, logDoc.data()]));
      watchLogRef.current = watchLog;
      const watchedIds = [...watchLog.entries()]
        .filter(([, log]) => log?.isWatched)
        .map(([movieId]) => movieId);
      const watchedSet = new Set(watchedIds.map(String));
      hasLiveDataRef.current = true;
      setWatchedMovieIds(watchedIds);
      setListMovies((current) => {
        const entries = Object.entries(current);
        if (!entries.length) return current;
        let changed = false;
        const next: Record<string, Movie[]> = {};
        for (const [listId, listItems] of entries) {
          let listChanged = false;
          const updatedItems = listItems.map((movie) => {
            const nextWatched = watchedSet.has(String(movie.id));
            if (Boolean(movie.isWatched) === nextWatched) return movie;
            listChanged = true;
            return { ...movie, isWatched: nextWatched };
          });
          if (listChanged) changed = true;
          next[listId] = listChanged ? updatedItems : listItems;
        }
        return changed ? next : current;
      });
      refreshMovies();
    });
    unsubMoviesRef.current = () => { unsubWishlist(); unsubWatchLog(); };

    const listsQ = query(collection(db, "users", user.uid, "lists"));
    const unsubLists = onSnapshot(listsQ, (snapshot) => {
      const nextLists = snapshot.docs.map((listDoc) => ({ id: listDoc.id, ...listDoc.data() } as UserList));
      if (
        ensuredListsUidRef.current !== user.uid &&
        (!nextLists.some((l) => l.id === "wishlist") || !nextLists.some((l) => l.id === "watched"))
      ) {
        ensuredListsUidRef.current = user.uid;
        ensureDefaultLists(user.uid).catch((error) => console.error("Default lists error:", error));
      }

      hasLiveDataRef.current = true;
      setLists(nextLists);

      const customLists = nextLists.filter((list) => list.type === "custom");
      const customIds = new Set(customLists.map((list) => list.id));

      for (const [listId, unsubscribe] of listMovieUnsubsRef.current.entries()) {
        if (!customIds.has(listId)) {
          unsubscribe();
          listMovieUnsubsRef.current.delete(listId);
        }
      }

      setListMovies((current) => {
        const staleKeys = Object.keys(current).filter((id) => !customIds.has(id));
        if (!staleKeys.length) return current;
        const next = { ...current };
        for (const key of staleKeys) delete next[key];
        return next;
      });

      customLists.forEach((list) => {
        if (listMovieUnsubsRef.current.has(list.id)) return;
        const moviesQ = query(collection(db, "users", user.uid, "lists", list.id, "movies"));
        const unsubscribe = onSnapshot(moviesQ, async (movieSnapshot) => {
          const rawMovies = movieSnapshot.docs.map((movieDoc) => ({ id: movieDoc.id, ...movieDoc.data() }));
          const localizedById = await fetchAndCacheMovies(rawMovies.map((movie) => movie.id), tmdb, region);
          const localizedMovies = rawMovies.map((savedMovie) => {
            const localizedMovie = localizedById.get(String(savedMovie.id));
            const log = watchLogRef.current.get(savedMovie.id);
            return localizedMovie
              ? { ...savedMovie, ...localizedMovie, isWatched: Boolean(log?.isWatched) }
              : { ...savedMovie, isWatched: Boolean(log?.isWatched) };
          });
          if (active) {
            hasLiveDataRef.current = true;
            setListMovies((current) => ({ ...current, [list.id]: localizedMovies }));
          }
        });
        listMovieUnsubsRef.current.set(list.id, unsubscribe);
      });
    });

    // Start listening to friends
    const friendsQ = query(collection(db, "users", user.uid, "friends"));
    unsubFriendsRef.current = onSnapshot(friendsQ, (snapshot) => {
      const data: Friend[] = [];
      snapshot.forEach((doc) => data.push({ id: doc.id, ...doc.data() } as Friend));
      setFriends(data);
      setFriendsLoading(false);
    }, () => {
      setFriendsLoading(false);
    });

    const listMovieUnsubs = listMovieUnsubsRef.current;
    return () => {
      active = false;
      currentSubscriptionRef.current = null;
      if (unsubMoviesRef.current) {
        unsubMoviesRef.current();
        unsubMoviesRef.current = null;
      }
      if (unsubFriendsRef.current) {
        unsubFriendsRef.current();
        unsubFriendsRef.current = null;
      }
      unsubLists();
      listMovieUnsubs.forEach((unsubscribe) => unsubscribe());
      listMovieUnsubs.clear();
    };
  }, [user, authLoading, language, region]);

  useEffect(() => {
    if (authLoading || !user || movies === undefined || !hasLiveDataRef.current) return;
    const key = `${user.uid}:${language}:${region}`;
    const timer = setTimeout(() => {
      writeCachedAppData(key, { movies, lists, listMovies, watchedMovieIds });
    }, 500);
    return () => clearTimeout(timer);
  }, [authLoading, user, language, region, movies, lists, listMovies, watchedMovieIds]);

  const value = useMemo<AppDataContextType>(() => ({
    movies,
    friends,
    moviesLoading,
    friendsLoading,
    lists,
    listMovies,
    watchedMovieIds,
  }), [movies, friends, moviesLoading, friendsLoading, lists, listMovies, watchedMovieIds]);

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
};
