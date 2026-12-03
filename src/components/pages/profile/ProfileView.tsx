"use client";

import { useMemo, useState } from "react";
import FriendRequests from "@/components/pages/profile/FriendRequests";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Compass, Film, Tv, Users } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import SeriesCard from "@/components/tv/SeriesCard";
import MovieRow from "@/components/pages/home/MovieRow";
import ProfileHeader from "@/components/pages/profile/ProfileHeader";
import StatsRow from "@/components/pages/profile/StatsRow";
import RecentlyWatched from "@/components/pages/profile/RecentlyWatched";
import PreferencesSection from "@/components/pages/profile/PreferencesSection";
import PageLoading from "@/components/ui/PageLoading";
import HorizontalMovieRail from "@/components/HorizontalMovieRail";
import {
  sortTvLibrary,
  statusLabel,
  tvStatusColors,
  type TvLibraryItem,
  type TvStatus,
} from "@/lib/tv";

const SERIES_STATUS_ORDER: TvStatus[] = [
  "watching",
  "completed",
  "watchlist",
  "on_hold",
  "dropped",
];

export function ProfileLoading() {
  return <PageLoading label="Profil yükleniyor" />;
}

function FriendsSection({ friends = [], onShare, t, language }) {
  const isEnglish = language === "en";
  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="friends-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <Users size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
          <h2 id="friends-title" className="font-syne text-xl font-medium text-text">
            {t("profile.friends")}
          </h2>
          <span className="font-mono text-xs tabular-nums text-faint">{friends.length}</span>
        </div>
        <button
          type="button"
          onClick={onShare}
          className="min-h-10 rounded-[10px] px-3 text-sm font-medium text-accent transition-colors duration-150 hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("profile.share")}
        </button>
      </div>

      {friends.length ? (
        <HorizontalMovieRail className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {friends.map((friend) => (
            <Link
              key={friend.id}
              href={`/u/${friend.uid}`}
              className="group flex w-16 shrink-0 flex-col items-center gap-2 rounded-[10px] p-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Avatar
                user={friend}
                size={56}
                alt={friend.displayName || "Friend avatar"}
                className="border border-border transition-colors duration-150 group-hover:border-accent/50"
              />
              <span className="w-full truncate text-xs font-medium text-muted group-hover:text-text">
                {friend.displayName?.split(" ")[0] || "User"}
              </span>
            </Link>
          ))}
        </HorizontalMovieRail>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-bg px-4 py-6 text-center">
          <Users size={20} strokeWidth={1.5} className="mx-auto mb-2 text-faint" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-muted">
            {isEnglish ? "Share your profile link to connect with friends." : "Profil linkini paylaşarak arkadaş ekleyebilirsin."}{" "}
            <button
              type="button"
              onClick={onShare}
              className="font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t("profile.share")}
            </button>
          </p>
        </div>
      )}
    </section>
  );
}

function WatchlistSection({ wishlist = [], language, t }) {
  const en = language === "en";
  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="profile-wishlist-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <Bookmark size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
          <h2 id="profile-wishlist-title" className="truncate font-syne text-xl font-medium text-text">
            {en ? "My watchlist" : "İzleme listem"}
          </h2>
          <span className="font-mono text-xs tabular-nums text-faint">{wishlist.length}</span>
        </div>
        <Link
          href="/lists/wishlist"
          className="inline-flex min-h-10 shrink-0 items-center rounded-[10px] px-3 text-sm font-medium text-accent transition-colors duration-150 hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("profile.all")}
        </Link>
      </div>
      {wishlist.length ? <MovieRow movies={wishlist} watchedLabel={t("profile.watched")} /> : (
        <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-bg px-5 py-6 text-center">
          <p className="text-sm text-muted">{t("home.emptyWatchlist")}</p>
          <Link href="/search" className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-medium text-bg hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <Compass size={16} strokeWidth={1.5} aria-hidden="true" />{t("profile.discover")}
          </Link>
        </div>
      )}
    </section>
  );
}

function Attribution({ t }) {
  return (
    <footer className="flex flex-col items-center gap-2 py-8 text-center">
      <a
        href="https://www.themoviedb.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="opacity-50 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Image
          src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
          alt="TMDB Logo"
          width={80}
          height={11}
          unoptimized
        />
      </a>
      <p className="max-w-xs text-xs leading-relaxed text-faint">{t("profile.attribution")}</p>
    </footer>
  );
}

export default function ProfileView({
  user,
  isAdmin = false,
  banInfo = null,
  language,
  region,
  movies,
  series = [],
  seriesLoading = false,
  friends,
  watched,
  wishlist,
  recentlyWatched,
  preferenceStatus,
  onPreferenceChange,
  onUpdateDisplayName,
  onRemoveProfilePhoto,
  onShare,
  onLogout,
  t,
}: {
  user: any;
  isAdmin?: boolean;
  banInfo?: { type: "full" | "restricted"; reason: string | null } | null;
  language: string;
  region: string;
  movies: any;
  series?: TvLibraryItem[];
  seriesLoading?: boolean;
  friends: any[];
  watched: any[];
  wishlist: any[];
  recentlyWatched: any[];
  preferenceStatus: string;
  onPreferenceChange: (field: string, value: string) => Promise<void>;
  onUpdateDisplayName: (displayName: string) => Promise<void>;
  onRemoveProfilePhoto: () => Promise<void>;
  onShare: () => void;
  onLogout: () => Promise<void>;
  t: (key: string, values?: Record<string, any>) => string;
}) {
  const [activeTab, setActiveTab] = useState<"movies" | "series" | "friends">("movies");
  const [seriesFilter, setSeriesFilter] = useState<"all" | TvStatus>("all");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const tr = language !== "en";

  const episodesCount = useMemo(
    () => series.reduce((sum, item) => sum + Number(item.watchedCount || 0), 0),
    [series],
  );

  const moviesCount = useMemo(() => {
    const ids = new Set<string>();
    for (const m of watched) ids.add(String(m.id));
    for (const m of wishlist) ids.add(String(m.id));
    return ids.size;
  }, [watched, wishlist]);

  const seriesCounts = useMemo(() => {
    const counts: Record<TvStatus, number> = {
      watching: 0,
      completed: 0,
      watchlist: 0,
      on_hold: 0,
      dropped: 0,
    };
    for (const item of series) {
      if (item.state.status in counts) counts[item.state.status]++;
    }
    return counts;
  }, [series]);

  const visibleSeries = useMemo(
    () =>
      seriesFilter === "all"
        ? sortTvLibrary(series)
        : series.filter((item) => item.state.status === seriesFilter),
    [series, seriesFilter],
  );

  return (
    <main className="min-h-full overflow-hidden bg-bg px-4 py-8 text-text sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-5xl">
        {banInfo?.type === "restricted" && (
          <div className="mb-4 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-warning">
            <p className="font-medium">
              {tr ? "Hesabınız yazma işlemlerine kısıtlandı." : "Your account has restricted write access."}
            </p>
            {banInfo.reason && (
              <p className="mt-1 text-xs text-muted">
                {tr ? "Sebep:" : "Reason:"} {banInfo.reason}
              </p>
            )}
          </div>
        )}
        <ProfileHeader
          user={user}
          isAdmin={isAdmin}
          language={language}
          onShare={onShare}
          onOpenSettings={() => setSettingsOpen(true)}
          t={t}
        />
        <StatsRow
          movies={movies}
          watchedCount={watched.length}
          wishlistCount={wishlist.length}
          seriesCount={series.length}
          episodesCount={episodesCount}
          seriesLoading={seriesLoading}
          language={language}
          t={t}
        />

        <div
          role="tablist"
          aria-label={tr ? "Profil bölümleri" : "Profile sections"}
          className="mt-6 mb-6 flex gap-1 overflow-x-auto border-b border-border scrollbar-hide"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "movies"}
            onClick={() => setActiveTab("movies")}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors duration-150 ${
              activeTab === "movies" ? "border-accent text-text" : "border-transparent text-muted hover:text-text"
            }`}
          >
            <Film size={16} strokeWidth={1.5} className={activeTab === "movies" ? "text-accent" : "text-muted"} aria-hidden="true" />
            <span>{tr ? "Filmler" : "Films"}</span>
            <span className="font-mono text-xs tabular-nums text-faint">{moviesCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "series"}
            onClick={() => setActiveTab("series")}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors duration-150 ${
              activeTab === "series" ? "border-accent text-text" : "border-transparent text-muted hover:text-text"
            }`}
          >
            <Tv size={16} strokeWidth={1.5} className={activeTab === "series" ? "text-accent" : "text-muted"} aria-hidden="true" />
            <span>{tr ? "Diziler" : "Series"}</span>
            <span className="font-mono text-xs tabular-nums text-faint">{series.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "friends"}
            onClick={() => setActiveTab("friends")}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors duration-150 ${
              activeTab === "friends" ? "border-accent text-text" : "border-transparent text-muted hover:text-text"
            }`}
          >
            <Users size={16} strokeWidth={1.5} className={activeTab === "friends" ? "text-accent" : "text-muted"} aria-hidden="true" />
            <span>{t("profile.friends")}</span>
            <span className="font-mono text-xs tabular-nums text-faint">{friends.length}</span>
          </button>
        </div>

        {activeTab === "movies" && (
          <div className="space-y-6">
            <RecentlyWatched movies={recentlyWatched} t={t} />
            <WatchlistSection wishlist={wishlist} language={language} t={t} />
          </div>
        )}

        {activeTab === "series" && (
          <section aria-label={tr ? "Dizi kütüphanem" : "My series library"}>
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {(["all", ...SERIES_STATUS_ORDER] as const).map((s) => {
                const active = s === seriesFilter;
                const activeClass =
                  s === "all" ? "border-text bg-text text-bg" : tvStatusColors[s].active;
                const count = s === "all" ? series.length : seriesCounts[s];
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSeriesFilter(s)}
                    className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-[10px] border px-3.5 text-sm font-medium transition-colors duration-150 ${
                      active ? activeClass : "border-border text-muted hover:text-text"
                    }`}
                  >
                    {s !== "all" && !active && (
                      <span className={`h-2 w-2 rounded-full ${tvStatusColors[s].dot}`} aria-hidden="true" />
                    )}
                    <span>{s === "all" ? (tr ? "Tümü" : "All") : statusLabel(s, tr)}</span>
                    <span className={`font-mono text-xs tabular-nums ${active ? "text-bg/80" : "text-faint"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {seriesLoading ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4" aria-busy="true">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="space-y-3">
                    <Skeleton className="aspect-[2/3] rounded-xl" height="auto" />
                    <Skeleton width="75%" height="0.9rem" rounded="sm" />
                    <Skeleton width="45%" height="0.7rem" rounded="sm" />
                  </div>
                ))}
              </div>
            ) : visibleSeries.length ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
                {visibleSeries.map((item) => (
                  <SeriesCard
                    key={item.series.id}
                    show={item.series}
                    status={item.state.status}
                    watchedCount={item.watchedCount}
                    tr={tr}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
                <Tv size={20} strokeWidth={1.5} className="mx-auto mb-3 text-muted" aria-hidden="true" />
                <p className="text-sm font-medium text-text">
                  {tr ? "Bu kategoride dizi bulunmuyor" : "No series in this category"}
                </p>
                <Link
                  href="/series"
                  className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-medium text-bg hover:brightness-110"
                >
                  {tr ? "Dizilere git" : "Browse series"}
                </Link>
              </div>
            )}
          </section>
        )}

        {activeTab === "friends" && (
          <div className="space-y-5">
            <FriendRequests language={language} />
            <FriendsSection friends={friends} onShare={onShare} t={t} language={language} />
          </div>
        )}

        <Attribution t={t} />
      </div>

      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title={t("settings.title")}
      >
        <PreferencesSection
          key={settingsOpen ? "open" : "closed"}
          displayName={user.displayName || ""}
          photoURL={user.photoURL || null}
          email={user.email || ""}
          language={language}
          region={region}
          onUpdateDisplayName={onUpdateDisplayName}
          onRemovePhoto={onRemoveProfilePhoto}
          onChange={onPreferenceChange}
          status={preferenceStatus}
          onLogout={onLogout}
          t={t}
        />
      </Modal>
    </main>
  );
}
