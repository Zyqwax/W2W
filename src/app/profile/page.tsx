"use client";

import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { translate } from "@/lib/i18n";
import ProfileView, { ProfileLoading } from "@/components/pages/profile/ProfileView";

export default function ProfilePage() {
  const { user, loading, isAdmin, banInfo, logout, language, region, updatePreferences, updateDisplayName, removeProfilePhoto } = useAuth();
  const { movies, friends } = useAppData();
  const router = useRouter();
  const t = (key: string, values?: Record<string, any>) => translate(language, key, values);
  const [preferenceStatus, setPreferenceStatus] = useState("idle");
  const [series, setSeries] = useState<any[]>([]);
  const [seriesLoading, setSeriesLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/tv?action=library")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((rows) => { if (active) setSeries(rows); })
      .catch(() => {})
      .finally(() => { if (active) setSeriesLoading(false); });
    return () => { active = false; };
  }, [user]);

  // ── Controller actions ─────────────────────────────────────────────────
  const handlePreferenceChange = async (field, value) => {
    setPreferenceStatus("saving");
    try {
      await updatePreferences({ [field]: value });
      setPreferenceStatus("saved");
    } catch (error) {
      console.error("Error saving preferences:", error);
      setPreferenceStatus("error");
    }
  };

  const handleShareProfile = () => {
    const url = `${window.location.origin}/u/${user.uid}`;
    if (navigator.share) {
      navigator.share({ title: t("profile.shareTitle"), text: t("profile.shareText"), url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => alert(t("profile.copied")));
    }
  };

  // ── Authentication gate ────────────────────────────────────────────────
  useEffect(() => {
    if (!loading && user === null) router.push("/login");
  }, [user, loading, router]);

  if (loading) return <ProfileLoading />;
  if (!user) return null;

  // ── Derived archive data ────────────────────────────────────────────────
  const watched = movies?.filter((movie) => movie.isWatched) || [];
  const wishlist = movies?.filter((movie) => movie.status === "wishlist") || [];
  const recentlyWatched = [...watched]
    .filter((movie) => movie.watchedAt != null && movie.watchedAt !== 0)
    .sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());

  // ── Presentational view ─────────────────────────────────────────────────
  return (
    <ProfileView
      user={user}
      isAdmin={isAdmin}
      banInfo={banInfo}
      language={language}
      region={region}
      movies={movies}
      series={series}
      seriesLoading={seriesLoading}
      friends={friends}
      watched={watched}
      wishlist={wishlist}
      recentlyWatched={recentlyWatched}
      preferenceStatus={preferenceStatus}
      onPreferenceChange={handlePreferenceChange}
      onUpdateDisplayName={updateDisplayName}
      onRemoveProfilePhoto={removeProfilePhoto}
      onShare={handleShareProfile}
      onLogout={logout}
      t={t}
    />
  );
}
