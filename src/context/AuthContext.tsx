"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import { db } from "@/lib/db-client";
import { doc, getDoc, setDoc, serverTimestamp } from "@/lib/store-client";
import { DEFAULT_LANGUAGE, DEFAULT_REGION, normalizeLanguage, normalizeRegion } from "@/lib/i18n";
import type { AuthContextType, LanguageCode, RegionCode } from "@/types";

const PREFS_STORAGE_KEY = "w2w_prefs_v1";

type CachedPrefs = {
  uid?: string;
  language: LanguageCode;
  region: RegionCode;
};

function readCachedPrefs(): CachedPrefs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      uid: typeof parsed?.uid === "string" ? parsed.uid : undefined,
      language: normalizeLanguage(parsed?.language),
      region: normalizeRegion(parsed?.region),
    };
  } catch {
    return null;
  }
}

function writeCachedPrefs(prefs: CachedPrefs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private mode errors.
  }
}

function clearUserAppDataCache(uid?: string | null) {
  if (typeof window === "undefined" || !uid) return;
  try {
    const prefix = `w2w_appdata_v1:${uid}:`;
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage errors.
  }
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  banInfo: null,
  loginWithGoogle: async () => {},
  logout: async () => {},
  language: DEFAULT_LANGUAGE,
  region: DEFAULT_REGION,
  updatePreferences: async () => {},
  updateDisplayName: async () => {},
  removeProfilePhoto: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const sessionState = authClient.useSession();
  const session = sessionState.data as unknown as { user: { id: string; name: string; email: string; image?: string | null } } | null;
  const isPending = sessionState.isPending;
  const rawUser = session?.user;
  const rawId = rawUser?.id ?? null;
  const rawName = rawUser?.name ?? null;
  const rawEmail = rawUser?.email ?? null;
  const rawImage = rawUser?.image ?? null;
  const [displayNameOverride, setDisplayNameOverride] = useState<string | null>(null);
  const [photoUrlOverride, setPhotoUrlOverride] = useState<string | null | undefined>(undefined);

  const user = useMemo<AuthContextType["user"]>(() => {
    if (!rawId) return null;
    const resolvedName = displayNameOverride ?? rawName ?? "";
    const resolvedImage = photoUrlOverride !== undefined ? photoUrlOverride : rawImage;
    return {
      id: rawId,
      uid: rawId,
      name: resolvedName,
      displayName: resolvedName,
      email: rawEmail ?? "",
      image: resolvedImage,
      photoURL: resolvedImage,
    };
  }, [rawId, rawName, rawEmail, rawImage, displayNameOverride, photoUrlOverride]);

  const [profileLoading, setProfileLoading] = useState(true);
  const loading = isPending || profileLoading;
  const [isAdmin, setIsAdmin] = useState(false);
  const [banInfo, setBanInfo] = useState<AuthContextType["banInfo"]>(null);
  const [language, setLanguage] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const [region, setRegion] = useState<RegionCode>(DEFAULT_REGION);
  const loadedUidRef = useRef<string | null>(null);
  const lastSeenUidRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    const cached = readCachedPrefs();
    if (!cached) return;
    queueMicrotask(() => {
      if (!active) return;
      setLanguage((prev) => (prev === cached.language ? prev : cached.language));
      setRegion((prev) => (prev === cached.region ? prev : cached.region));
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (isPending) return;

    let active = true;
    if (!rawId) {
      loadedUidRef.current = null;
      lastSeenUidRef.current = null;
      queueMicrotask(() => {
        if (!active) return;
        setDisplayNameOverride(null);
        setPhotoUrlOverride(undefined);
        setIsAdmin(false);
        setBanInfo(null);
        setProfileLoading(false);
      });
      return () => { active = false; };
    }

    if (loadedUidRef.current === rawId) return;

    const cached = readCachedPrefs();
    const hasCachedForUser = cached?.uid === rawId;
    queueMicrotask(() => {
      if (!active) return;
      if (hasCachedForUser) {
        setLanguage((prev) => (prev === cached.language ? prev : cached.language));
        setRegion((prev) => (prev === cached.region ? prev : cached.region));
        setProfileLoading(false);
      } else {
        setProfileLoading(true);
      }
    });

    const loadProfile = async () => {
      try {
        const userRef = doc(db, "users", rawId);
        const profileSnap = await getDoc(userRef);
        const profile = profileSnap.exists() ? profileSnap.data() : {};
        const nextLang = normalizeLanguage(profile.language);
        const nextRegion = normalizeRegion(profile.region);
        writeCachedPrefs({ uid: rawId, language: nextLang, region: nextRegion });

        if (active) {
          loadedUidRef.current = rawId;
          setLanguage((prev) => (prev === nextLang ? prev : nextLang));
          setRegion((prev) => (prev === nextRegion ? prev : nextRegion));
          setIsAdmin(Boolean(profile.isAdmin));
          setBanInfo(
            profile.banType === "full" || profile.banType === "restricted"
              ? { type: profile.banType, reason: profile.banReason ?? null }
              : null,
          );
          if (typeof profile.displayName === "string" && profile.displayName.trim() && profile.displayName !== rawName) {
            setDisplayNameOverride(profile.displayName);
          }
          if (profileSnap.exists() && profile.photoURL !== rawImage) {
            setPhotoUrlOverride(typeof profile.photoURL === "string" ? profile.photoURL : null);
          }
        }

        const lastSeenKey = `w2w_last_seen_${rawId}`;
        const alreadySentLastSeen =
          lastSeenUidRef.current === rawId ||
          (typeof window !== "undefined" && window.sessionStorage.getItem(lastSeenKey) === "1");

        if (!alreadySentLastSeen) {
          lastSeenUidRef.current = rawId;
          if (typeof window !== "undefined") {
            try {
              window.sessionStorage.setItem(lastSeenKey, "1");
            } catch {
              // Ignore sessionStorage errors.
            }
          }
          // Save basic profile info without replacing existing preferences, custom display name, or removed photo.
          await setDoc(userRef, {
            uid: rawId,
            ...(profile.displayName ? {} : { displayName: rawName ?? "" }),
            email: rawEmail ?? "",
            lastSeen: serverTimestamp()
          }, { merge: true, silent: true });
        }
      } catch (error) {
        console.error("Error loading user profile:", error);
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    void loadProfile();
    return () => { active = false; };
  }, [isPending, rawId, rawName, rawEmail, rawImage]);

  const loginWithGoogle = useCallback(async () => {
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "/app" });
    } catch (error) {
      console.error("Google login failed", error);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      clearUserAppDataCache(user?.uid);
      await authClient.signOut();
    } catch (error) {
      console.error("Logout failed", error);
    }
  }, [user]);

  const updatePreferences = useCallback(async (preferences: { language?: string; region?: string }) => {
    if (!user) throw new Error("Not authenticated");

    const nextLanguage = normalizeLanguage(preferences.language ?? language);
    const nextRegion = normalizeRegion(preferences.region ?? region);
    const previous = { language, region };
    setLanguage(nextLanguage);
    setRegion(nextRegion);
    writeCachedPrefs({ uid: user.uid, language: nextLanguage, region: nextRegion });

    try {
      await setDoc(doc(db, "users", user.uid), {
        language: nextLanguage,
        region: nextRegion,
      }, { merge: true });
    } catch (error) {
      setLanguage(previous.language);
      setRegion(previous.region);
      writeCachedPrefs({ uid: user.uid, language: previous.language, region: previous.region });
      throw error;
    }
  }, [user, language, region]);

  const updateDisplayName = useCallback(async (nextName: string) => {
    if (!user) throw new Error("Not authenticated");
    const trimmed = nextName.trim();
    if (!trimmed || trimmed.length > 80) throw new Error("Invalid display name");

    const previous = displayNameOverride;
    setDisplayNameOverride(trimmed);
    try {
      await setDoc(doc(db, "users", user.uid), { displayName: trimmed }, { merge: true, silent: true });
    } catch (error) {
      setDisplayNameOverride(previous);
      throw error;
    }
  }, [user, displayNameOverride]);

  const removeProfilePhoto = useCallback(async () => {
    if (!user) throw new Error("Not authenticated");
    const previous = photoUrlOverride;
    setPhotoUrlOverride(null);
    try {
      await setDoc(doc(db, "users", user.uid), { photoURL: null }, { merge: true, silent: true });
    } catch (error) {
      setPhotoUrlOverride(previous);
      throw error;
    }
  }, [user, photoUrlOverride]);

  const value = useMemo<AuthContextType>(() => ({
    user,
    loading,
    isAdmin,
    banInfo,
    loginWithGoogle,
    logout,
    language,
    region,
    updatePreferences,
    updateDisplayName,
    removeProfilePhoto,
  }), [user, loading, isAdmin, banInfo, loginWithGoogle, logout, language, region, updatePreferences, updateDisplayName, removeProfilePhoto]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
