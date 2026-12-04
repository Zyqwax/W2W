"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  Ban,
  CheckCircle2,
  ClipboardList,
  Film,
  Flag,
  KeyRound,
  LogOut,
  MessageSquareLock,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserCog,
  Users,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

type TabId = "overview" | "users" | "reports" | "audit" | "logins";

type StatsPayload = {
  usersTotal: number;
  usersActive24h: number;
  usersActive7d: number;
  usersNew7d: number;
  usersBannedFull: number;
  usersRestricted: number;
  moviesCached: number;
  tvSeriesCached: number;
  watchLogsTotal: number;
  reviewsTotal: number;
  listsTotal: number;
  publicListsTotal: number;
  messagesTotal: number;
  openReportsCount: number;
  recentUsers: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    banType: string | null;
    createdAt: string;
    lastSeenAt: string | null;
  }[];
};

type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  language: string;
  region: string;
  banType: string | null;
  banReason: string | null;
  bannedAt: string | null;
  lastSeenAt: string | null;
  createdAt: string;
  isAdmin: boolean;
  sessionsCount: number;
  watchLogsCount: number;
  listsCount: number;
  openReportsCount: number;
};

type ReportPreview =
  | { kind: "list"; missing?: boolean; id?: string; name?: string; visibility?: string }
  | { kind: "review"; missing?: boolean; movieId?: string; movieTitle?: string; rating?: number | null; review?: string | null };

type AdminReportRow = {
  id: string;
  reporterId: string;
  targetType: "user" | "list" | "review";
  targetId: string;
  targetUserId: string | null;
  reason: string;
  details: string | null;
  status: "open" | "resolved" | "dismissed";
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  reporter: { id: string; name: string; email: string } | null;
  targetUser: { id: string; name: string; email: string; banType: string | null } | null;
  preview: ReportPreview | null;
};

type AuditLogRow = {
  id: string;
  adminUserId: string | null;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  reason: string | null;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  createdAt: string;
};

type LoginLogRow = {
  id: string;
  userId: string | null;
  email: string | null;
  event: "login_success" | "login_blocked" | "signup" | string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
};

type UserActionKind = "ban" | "restrict" | "unban" | "revoke_sessions" | "reset_profile" | "delete";

const USER_ACTION_LABELS: Record<UserActionKind, { title: string; button: string; tone: "danger" | "primary" | "ghost" }> = {
  ban: { title: "Kullanıcıyı Tam Banla", button: "Tam Banla", tone: "danger" },
  restrict: { title: "Yazma Erişimini Kısıtla", button: "Kısıtla", tone: "danger" },
  unban: { title: "Ban / Kısıtlamayı Kaldır", button: "Engeli Kaldır", tone: "primary" },
  revoke_sessions: { title: "Tüm Oturumları Sonlandır", button: "Oturumları Kapat", tone: "ghost" },
  reset_profile: { title: "İsim ve Avatarı Sıfırla", button: "Profili Sıfırla", tone: "ghost" },
  delete: { title: "Hesabı Kalıcı Sil", button: "Hesabı Sil", tone: "danger" },
};

const AUDIT_ACTIONS = [
  "all",
  "user.ban",
  "user.restrict",
  "user.unban",
  "user.revoke_sessions",
  "user.reset_profile",
  "user.delete",
  "list.hide",
  "list.delete",
  "review.delete",
  "report.resolve",
  "report.dismiss",
];

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function BanBadge({ banType }: { banType: string | null }) {
  if (banType === "full") return <Badge tone="danger">Tam Ban</Badge>;
  if (banType === "restricted") return <Badge tone="warning">Kısıtlı</Badge>;
  return <Badge tone="success">Aktif</Badge>;
}

export default function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const [tab, setTab] = useState<TabId>("overview");
  const [banner, setBanner] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  // Overview state
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Users state
  const [userQuery, setUserQuery] = useState("");
  const [userFilter, setUserFilter] = useState<"all" | "active" | "restricted" | "banned">("all");
  const [userOffset, setUserOffset] = useState(0);
  const [usersData, setUsersData] = useState<{ items: AdminUserRow[]; total: number }>({ items: [], total: 0 });
  const [usersLoading, setUsersLoading] = useState(false);

  // Reports state
  const [reportStatus, setReportStatus] = useState<"open" | "resolved" | "dismissed" | "all">("open");
  const [reportOffset, setReportOffset] = useState(0);
  const [reportsData, setReportsData] = useState<{ items: AdminReportRow[]; total: number }>({ items: [], total: 0 });
  const [reportsLoading, setReportsLoading] = useState(false);

  // Audit log state
  const [auditAction, setAuditAction] = useState("all");
  const [auditQuery, setAuditQuery] = useState("");
  const [auditOffset, setAuditOffset] = useState(0);
  const [auditData, setAuditData] = useState<{ items: AuditLogRow[]; total: number }>({ items: [], total: 0 });
  const [auditLoading, setAuditLoading] = useState(false);

  // Login log state
  const [loginEvent, setLoginEvent] = useState("all");
  const [loginQuery, setLoginQuery] = useState("");
  const [loginOffset, setLoginOffset] = useState(0);
  const [loginData, setLoginData] = useState<{ items: LoginLogRow[]; total: number }>({ items: [], total: 0 });
  const [loginLoading, setLoginLoading] = useState(false);

  // Modals
  const [userModal, setUserModal] = useState<{ user: AdminUserRow; action: UserActionKind } | null>(null);
  const [actionReason, setActionReason] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [actionSubmitting, setActionSubmitting] = useState(false);

  const [reportModal, setReportModal] = useState<{ report: AdminReportRow; mode: "resolve" | "dismiss" } | null>(null);
  const [modAction, setModAction] = useState("none");
  const [reportNote, setReportNote] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);

  const loadStats = useCallback(async () => {
    await Promise.resolve();
    setStatsLoading(true);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setStats(await res.json());
    } catch {
      setBanner({ kind: "error", text: "Özet istatistikleri yüklenemedi." });
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    await Promise.resolve();
    setUsersLoading(true);
    try {
      const params = new URLSearchParams({
        filter: userFilter,
        limit: "25",
        offset: String(userOffset),
      });
      if (userQuery.trim()) params.set("q", userQuery.trim());
      const res = await fetch(`/api/admin/users?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      setUsersData(await res.json());
    } catch {
      setBanner({ kind: "error", text: "Kullanıcı listesi yüklenemedi." });
    } finally {
      setUsersLoading(false);
    }
  }, [userFilter, userOffset, userQuery]);

  const loadReports = useCallback(async () => {
    await Promise.resolve();
    setReportsLoading(true);
    try {
      const params = new URLSearchParams({
        status: reportStatus,
        limit: "25",
        offset: String(reportOffset),
      });
      const res = await fetch(`/api/admin/reports?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      setReportsData(await res.json());
    } catch {
      setBanner({ kind: "error", text: "Raporlar yüklenemedi." });
    } finally {
      setReportsLoading(false);
    }
  }, [reportStatus, reportOffset]);

  const loadAudit = useCallback(async () => {
    await Promise.resolve();
    setAuditLoading(true);
    try {
      const params = new URLSearchParams({
        action: auditAction,
        limit: "50",
        offset: String(auditOffset),
      });
      if (auditQuery.trim()) params.set("q", auditQuery.trim());
      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      setAuditData(await res.json());
    } catch {
      setBanner({ kind: "error", text: "Audit log kayıtları yüklenemedi." });
    } finally {
      setAuditLoading(false);
    }
  }, [auditAction, auditOffset, auditQuery]);

  const loadLogins = useCallback(async () => {
    await Promise.resolve();
    setLoginLoading(true);
    try {
      const params = new URLSearchParams({
        event: loginEvent,
        limit: "50",
        offset: String(loginOffset),
      });
      if (loginQuery.trim()) params.set("q", loginQuery.trim());
      const res = await fetch(`/api/admin/login-logs?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      setLoginData(await res.json());
    } catch {
      setBanner({ kind: "error", text: "Giriş logları yüklenemedi." });
    } finally {
      setLoginLoading(false);
    }
  }, [loginEvent, loginOffset, loginQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadStats(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadStats]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (tab === "users") void loadUsers();
      else if (tab === "reports") void loadReports();
      else if (tab === "audit") void loadAudit();
      else if (tab === "logins") void loadLogins();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [tab, loadUsers, loadReports, loadAudit, loadLogins]);

  const handleUserActionSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!userModal) return;
    setActionSubmitting(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userModal.user.id)}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: userModal.action,
          reason: actionReason,
          confirmEmail,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBanner({ kind: "error", text: payload.error || "İşlem başarısız oldu." });
        return;
      }
      setUserModal(null);
      setActionReason("");
      setConfirmEmail("");
      setBanner({ kind: "success", text: "Kullanıcı moderasyon işlemi uygulandı ve audit log'a kaydedildi." });
      await Promise.all([loadUsers(), loadStats()]);
    } catch {
      setBanner({ kind: "error", text: "Sunucu hatası oluştu." });
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleReportActionSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!reportModal) return;
    setReportSubmitting(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/reports/${encodeURIComponent(reportModal.report.id)}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: reportModal.mode,
          moderationAction: reportModal.mode === "resolve" ? modAction : "none",
          note: reportNote,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBanner({ kind: "error", text: payload.error || "Rapor işlemi başarısız oldu." });
        return;
      }
      setReportModal(null);
      setModAction("none");
      setReportNote("");
      setBanner({ kind: "success", text: "Rapor güncellendi ve audit log'a kaydedildi." });
      await Promise.all([loadReports(), loadStats()]);
    } catch {
      setBanner({ kind: "error", text: "Sunucu hatası oluştu." });
    } finally {
      setReportSubmitting(false);
    }
  };

  return (
    <main className="min-h-full bg-bg px-4 py-8 text-text sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-accent">
              <Shield size={15} aria-hidden="true" />
              <span>SHADE Yönetim & Moderasyon</span>
            </div>
            <h1 className="mt-1 font-syne text-2xl font-medium sm:text-3xl">Admin Panel</h1>
            <p className="mt-1 truncate text-xs text-muted">Yetkili oturum: {adminEmail}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                void loadStats();
                if (tab === "users") void loadUsers();
                if (tab === "reports") void loadReports();
                if (tab === "audit") void loadAudit();
                if (tab === "logins") void loadLogins();
              }}
            >
              <RefreshCw size={15} aria-hidden="true" />
              Yenile
            </Button>
            <Link
              href="/profile"
              className="inline-flex min-h-11 items-center rounded-[10px] border border-border bg-surface-2 px-3.5 text-xs font-medium text-text transition-colors hover:border-accent/50"
            >
              Profile Dön
            </Link>
          </div>
        </header>

        {banner && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              banner.kind === "success"
                ? "border-success/40 bg-success/10 text-success"
                : "border-danger/40 bg-danger/10 text-danger"
            }`}
          >
            <span>{banner.text}</span>
            <button type="button" onClick={() => setBanner(null)} className="text-xs underline">
              Kapat
            </button>
          </div>
        )}

        <nav
          role="tablist"
          aria-label="Admin bölümleri"
          className="flex gap-1 overflow-x-auto border-b border-border scrollbar-hide"
        >
          {[
            { id: "overview" as const, label: "Özet", icon: Activity },
            { id: "users" as const, label: "Kullanıcılar", icon: Users },
            {
              id: "reports" as const,
              label: "Raporlar",
              icon: Flag,
              badge: stats?.openReportsCount ?? 0,
            },
            { id: "audit" as const, label: "Audit Log", icon: ClipboardList },
            { id: "logins" as const, label: "Giriş Logları", icon: KeyRound },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors ${
                  active ? "border-accent text-text" : "border-transparent text-muted hover:text-text"
                }`}
              >
                <Icon size={16} className={active ? "text-accent" : "text-muted"} aria-hidden="true" />
                <span>{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <Badge tone="danger">{item.badge}</Badge>
                )}
              </button>
            );
          })}
        </nav>

        {tab === "overview" && (
          <section className="space-y-6">
            {statsLoading && !stats ? (
              <p className="text-sm text-muted">İstatistikler yükleniyor...</p>
            ) : stats ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {[
                    { label: "Toplam Kullanıcı", value: stats.usersTotal, sub: `Son 7 gün +${stats.usersNew7d}` },
                    { label: "Aktif (24s / 7g)", value: `${stats.usersActive24h} / ${stats.usersActive7d}`, sub: "Son görülme" },
                    { label: "Cezalı Hesaplar", value: `${stats.usersBannedFull} / ${stats.usersRestricted}`, sub: "Tam Ban / Kısıtlı" },
                    { label: "Açık Raporlar", value: stats.openReportsCount, sub: "Moderasyon bekleyen" },
                    { label: "Önbellekli Film / Dizi", value: `${stats.moviesCached} / ${stats.tvSeriesCached}`, sub: "TMDB kataloğu" },
                    { label: "İzleme / Yorum", value: `${stats.watchLogsTotal} / ${stats.reviewsTotal}`, sub: "Film logları" },
                    { label: "Listeler (Herkese Açık)", value: `${stats.listsTotal} (${stats.publicListsTotal})`, sub: "Kullanıcı listeleri" },
                    { label: "Toplam Özel Mesaj", value: stats.messagesTotal, sub: "İçerik gizli (sadece sayaç)" },
                  ].map((card) => (
                    <div key={card.label} className="rounded-xl border border-border bg-surface p-4">
                      <p className="text-xs text-muted">{card.label}</p>
                      <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-text">{card.value}</p>
                      <p className="mt-1 text-xs text-faint">{card.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4 text-xs text-muted">
                  <MessageSquareLock size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                  <p>
                    Gizlilik politikası gereği özel mesajların içeriği admin panelinde görüntülenmez; yalnızca toplam mesaj sayısı izlenir.
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface p-5">
                  <h2 className="mb-4 font-syne text-lg font-medium">Son Kayıt Olan Kullanıcılar</h2>
                  <div className="divide-y divide-border">
                    {stats.recentUsers.map((u) => (
                      <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar user={{ displayName: u.name, photoURL: u.image }} size={36} alt={u.name} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-text">{u.name}</p>
                            <p className="truncate text-xs text-muted">{u.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <BanBadge banType={u.banType} />
                          <span className="font-mono text-xs tabular-nums text-faint">{formatDate(u.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </section>
        )}

        {tab === "users" && (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setUserOffset(0);
                  void loadUsers();
                }}
                className="flex flex-1 items-center gap-2"
              >
                <div className="relative flex-1">
                  <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden="true" />
                  <input
                    type="search"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="İsim, e-posta veya kullanıcı ID ara..."
                    className="min-h-10 w-full rounded-[10px] border border-border bg-bg pl-9 pr-3 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
                  />
                </div>
                <Button type="submit" size="sm">Ara</Button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all" as const, label: "Tümü" },
                  { id: "active" as const, label: "Aktif" },
                  { id: "restricted" as const, label: "Kısıtlı" },
                  { id: "banned" as const, label: "Tam Banlı" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setUserFilter(f.id);
                      setUserOffset(0);
                    }}
                    className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      userFilter === f.id
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-border bg-bg text-muted hover:text-text"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {usersLoading ? (
              <p className="text-sm text-muted">Kullanıcılar yükleniyor...</p>
            ) : !usersData.items.length ? (
              <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
                Eşleşen kullanıcı bulunamadı.
              </div>
            ) : (
              <div className="space-y-3">
                {usersData.items.map((u) => (
                  <div key={u.id} className="rounded-xl border border-border bg-surface p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <Avatar user={{ displayName: u.name, photoURL: u.image }} size={44} alt={u.name} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium text-text">{u.name}</p>
                            {u.isAdmin && <Badge tone="accent">Admin</Badge>}
                            <BanBadge banType={u.banType} />
                            {u.openReportsCount > 0 && <Badge tone="danger">{u.openReportsCount} açık rapor</Badge>}
                          </div>
                          <p className="truncate text-xs text-muted">{u.email} · <span className="font-mono">{u.id}</span></p>
                          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-faint">
                            <span>Oturum: {u.sessionsCount}</span>
                            <span>İzleme: {u.watchLogsCount}</span>
                            <span>Liste: {u.listsCount}</span>
                            <span>Son görülme: {formatDate(u.lastSeenAt)}</span>
                          </div>
                          {u.banReason && (
                            <p className="mt-1.5 text-xs text-warning">Ceza sebebi: {u.banReason}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {!u.isAdmin && u.banType !== "full" && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setActionReason("");
                              setConfirmEmail("");
                              setUserModal({ user: u, action: "ban" });
                            }}
                          >
                            <Ban size={14} aria-hidden="true" />
                            Tam Ban
                          </Button>
                        )}
                        {!u.isAdmin && u.banType !== "restricted" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setActionReason("");
                              setConfirmEmail("");
                              setUserModal({ user: u, action: "restrict" });
                            }}
                          >
                            <ShieldAlert size={14} aria-hidden="true" />
                            Kısıtla
                          </Button>
                        )}
                        {u.banType && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setActionReason("");
                              setConfirmEmail("");
                              setUserModal({ user: u, action: "unban" });
                            }}
                          >
                            <UserCheck size={14} aria-hidden="true" />
                            Ban Kaldır
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setActionReason("");
                            setConfirmEmail("");
                            setUserModal({ user: u, action: "revoke_sessions" });
                          }}
                        >
                          <LogOut size={14} aria-hidden="true" />
                          Oturumları Kapat
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setActionReason("");
                            setConfirmEmail("");
                            setUserModal({ user: u, action: "reset_profile" });
                          }}
                        >
                          <UserCog size={14} aria-hidden="true" />
                          Profil Sıfırla
                        </Button>
                        {!u.isAdmin && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="border-danger/40 text-danger hover:bg-danger/10"
                            onClick={() => {
                              setActionReason("");
                              setConfirmEmail("");
                              setUserModal({ user: u, action: "delete" });
                            }}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            Sil
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-muted">
              <span className="font-mono tabular-nums">Toplam: {usersData.total}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" disabled={userOffset === 0} onClick={() => setUserOffset(Math.max(0, userOffset - 25))}>
                  Önceki
                </Button>
                <Button size="sm" variant="ghost" disabled={userOffset + 25 >= usersData.total} onClick={() => setUserOffset(userOffset + 25)}>
                  Sonraki
                </Button>
              </div>
            </div>
          </section>
        )}

        {tab === "reports" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "open" as const, label: "Açık" },
                  { id: "resolved" as const, label: "Çözülen" },
                  { id: "dismissed" as const, label: "Reddedilen" },
                  { id: "all" as const, label: "Tümü" },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setReportStatus(s.id);
                      setReportOffset(0);
                    }}
                    className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      reportStatus === s.id
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-border bg-bg text-muted hover:text-text"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs tabular-nums text-muted">Toplam: {reportsData.total}</span>
            </div>

            {reportsLoading ? (
              <p className="text-sm text-muted">Raporlar yükleniyor...</p>
            ) : !reportsData.items.length ? (
              <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
                Bu kategoride rapor bulunmuyor.
              </div>
            ) : (
              <div className="space-y-3">
                {reportsData.items.map((rep) => (
                  <div key={rep.id} className="space-y-3 rounded-xl border border-border bg-surface p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={rep.status === "open" ? "danger" : rep.status === "resolved" ? "success" : "muted"}>
                            {rep.status === "open" ? "Açık" : rep.status === "resolved" ? "Çözüldü" : "Reddedildi"}
                          </Badge>
                          <Badge tone="info">{rep.targetType}</Badge>
                          <Badge tone="warning">{rep.reason}</Badge>
                          <span className="font-mono text-xs text-faint">{formatDate(rep.createdAt)}</span>
                        </div>
                        <p className="text-xs text-muted">
                          Bildiren: <span className="text-text">{rep.reporter?.name || rep.reporterId}</span>
                          {rep.targetUser && (
                            <> · Hedef kullanıcı: <span className="text-text">{rep.targetUser.name}</span> ({rep.targetUser.email})</>
                          )}
                        </p>
                      </div>

                      {rep.status === "open" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setModAction("none");
                              setReportNote("");
                              setReportModal({ report: rep, mode: "resolve" });
                            }}
                          >
                            <CheckCircle2 size={14} aria-hidden="true" />
                            Çözümle
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setModAction("none");
                              setReportNote("");
                              setReportModal({ report: rep, mode: "dismiss" });
                            }}
                          >
                            Reddet
                          </Button>
                        </div>
                      )}
                    </div>

                    {rep.details && (
                      <p className="rounded-lg border border-border bg-bg px-3 py-2 text-xs text-text">
                        {rep.details}
                      </p>
                    )}

                    {rep.preview && (
                      <div className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-muted">
                        {rep.preview.missing ? (
                          <span>Hedef içerik artık mevcut değil.</span>
                        ) : rep.preview.kind === "list" ? (
                          <span>
                            Liste: <strong className="text-text">{rep.preview.name}</strong> ({rep.preview.visibility})
                          </span>
                        ) : rep.preview.kind === "review" ? (
                          <div className="space-y-1">
                            <p className="flex items-center gap-1.5 font-medium text-text">
                              <Film size={13} aria-hidden="true" />
                              {rep.preview.movieTitle}
                            </p>
                            <p className="text-text">{rep.preview.review}</p>
                          </div>
                        ) : null}
                      </div>
                    )}

                    {rep.resolutionNote && (
                      <p className="text-xs text-faint">Karar notu: {rep.resolutionNote}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" disabled={reportOffset === 0} onClick={() => setReportOffset(Math.max(0, reportOffset - 25))}>
                Önceki
              </Button>
              <Button size="sm" variant="ghost" disabled={reportOffset + 25 >= reportsData.total} onClick={() => setReportOffset(reportOffset + 25)}>
                Sonraki
              </Button>
            </div>
          </section>
        )}

        {tab === "audit" && (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
              <select
                value={auditAction}
                onChange={(e) => {
                  setAuditAction(e.target.value);
                  setAuditOffset(0);
                }}
                aria-label="Aksiyon filtresi"
                className="min-h-10 rounded-[10px] border border-border bg-bg px-3 text-sm text-text focus:border-accent focus:outline-none"
              >
                {AUDIT_ACTIONS.map((a) => (
                  <option key={a} value={a}>{a === "all" ? "Tüm aksiyonlar" : a}</option>
                ))}
              </select>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setAuditOffset(0);
                  void loadAudit();
                }}
                className="flex flex-1 gap-2"
              >
                <input
                  type="search"
                  value={auditQuery}
                  onChange={(e) => setAuditQuery(e.target.value)}
                  placeholder="Admin e-posta, hedef ID veya sebep ara..."
                  className="min-h-10 flex-1 rounded-[10px] border border-border bg-bg px-3 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
                />
                <Button type="submit" size="sm">Filtrele</Button>
              </form>
            </div>

            {auditLoading ? (
              <p className="text-sm text-muted">Audit log yükleniyor...</p>
            ) : !auditData.items.length ? (
              <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
                Kayıt bulunamadı.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="border-b border-border bg-surface-2 text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Tarih</th>
                      <th className="px-4 py-3 font-medium">Admin</th>
                      <th className="px-4 py-3 font-medium">Aksiyon</th>
                      <th className="px-4 py-3 font-medium">Hedef</th>
                      <th className="px-4 py-3 font-medium">Sebep / Detay</th>
                      <th className="px-4 py-3 font-medium">IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {auditData.items.map((log) => (
                      <tr key={log.id} className="align-top">
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-faint">
                          {formatDate(log.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-text">{log.adminEmail}</td>
                        <td className="px-4 py-3">
                          <Badge tone={log.action.includes("ban") || log.action.includes("delete") ? "danger" : "accent"}>
                            {log.action}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-muted">
                          {log.targetType}:{log.targetId}
                        </td>
                        <td className="max-w-xs px-4 py-3 text-muted">
                          {log.reason && <p className="text-text">{log.reason}</p>}
                          {log.metadata && Object.keys(log.metadata).length > 0 && (
                            <p className="mt-1 break-all font-mono text-[11px] text-faint">
                              {JSON.stringify(log.metadata)}
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-faint">
                          {log.ipAddress || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-muted">
              <span className="font-mono tabular-nums">Toplam: {auditData.total}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" disabled={auditOffset === 0} onClick={() => setAuditOffset(Math.max(0, auditOffset - 50))}>
                  Önceki
                </Button>
                <Button size="sm" variant="ghost" disabled={auditOffset + 50 >= auditData.total} onClick={() => setAuditOffset(auditOffset + 50)}>
                  Sonraki
                </Button>
              </div>
            </div>
          </section>
        )}

        {tab === "logins" && (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center">
              <select
                value={loginEvent}
                onChange={(e) => {
                  setLoginEvent(e.target.value);
                  setLoginOffset(0);
                }}
                aria-label="Olay filtresi"
                className="min-h-10 rounded-[10px] border border-border bg-bg px-3 text-sm text-text focus:border-accent focus:outline-none"
              >
                <option value="all">Tüm olaylar</option>
                <option value="login_success">Başarılı Giriş</option>
                <option value="login_blocked">Engellenen Giriş</option>
                <option value="signup">Yeni Kayıt</option>
              </select>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setLoginOffset(0);
                  void loadLogins();
                }}
                className="flex flex-1 gap-2"
              >
                <input
                  type="search"
                  value={loginQuery}
                  onChange={(e) => setLoginQuery(e.target.value)}
                  placeholder="E-posta, kullanıcı ID, IP veya cihaz ara..."
                  className="min-h-10 flex-1 rounded-[10px] border border-border bg-bg px-3 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
                />
                <Button type="submit" size="sm">Filtrele</Button>
              </form>
            </div>

            {loginLoading ? (
              <p className="text-sm text-muted">Giriş logları yükleniyor...</p>
            ) : !loginData.items.length ? (
              <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
                Kayıt bulunamadı.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="border-b border-border bg-surface-2 text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Tarih</th>
                      <th className="px-4 py-3 font-medium">Olay</th>
                      <th className="px-4 py-3 font-medium">E-posta / Kullanıcı</th>
                      <th className="px-4 py-3 font-medium">IP</th>
                      <th className="px-4 py-3 font-medium">Cihaz / User-Agent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {loginData.items.map((log) => (
                      <tr key={log.id} className="align-top">
                        <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-faint">
                          {formatDate(log.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={
                              log.event === "login_blocked"
                                ? "danger"
                                : log.event === "signup"
                                  ? "info"
                                  : "success"
                            }
                          >
                            {log.event === "login_blocked"
                              ? "Engellendi"
                              : log.event === "signup"
                                ? "Yeni Kayıt"
                                : "Başarılı"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-text">{log.email || "—"}</p>
                          {log.userId && <p className="font-mono text-[11px] text-faint">{log.userId}</p>}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-muted">
                          {log.ipAddress || "—"}
                        </td>
                        <td className="max-w-xs break-all px-4 py-3 text-faint">
                          {log.userAgent || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-muted">
              <span className="font-mono tabular-nums">Toplam: {loginData.total}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" disabled={loginOffset === 0} onClick={() => setLoginOffset(Math.max(0, loginOffset - 50))}>
                  Önceki
                </Button>
                <Button size="sm" variant="ghost" disabled={loginOffset + 50 >= loginData.total} onClick={() => setLoginOffset(loginOffset + 50)}>
                  Sonraki
                </Button>
              </div>
            </div>
          </section>
        )}
      </div>

      <Modal
        open={Boolean(userModal)}
        onClose={() => setUserModal(null)}
        title={userModal ? USER_ACTION_LABELS[userModal.action].title : undefined}
        description={userModal ? `${userModal.user.name} (${userModal.user.email})` : undefined}
      >
        {userModal && (
          <form onSubmit={handleUserActionSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-action-reason" className="mb-1.5 block text-xs font-medium text-muted">
                Sebep / Audit Log Notu
              </label>
              <textarea
                id="admin-action-reason"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="Moderasyon sebebini yazın..."
                className="w-full rounded-[10px] border border-border bg-bg p-3 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>

            {userModal.action === "delete" && (
              <div>
                <label htmlFor="confirm-delete-email" className="mb-1.5 block text-xs font-medium text-danger">
                  Onaylamak için kullanıcının e-postasını yazın: {userModal.user.email}
                </label>
                <input
                  id="confirm-delete-email"
                  type="email"
                  required
                  value={confirmEmail}
                  onChange={(e) => setConfirmEmail(e.target.value)}
                  placeholder={userModal.user.email}
                  className="min-h-10 w-full rounded-[10px] border border-danger/50 bg-bg px-3 text-sm text-text focus:border-danger focus:outline-none"
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setUserModal(null)} disabled={actionSubmitting}>
                İptal
              </Button>
              <Button
                type="submit"
                variant={USER_ACTION_LABELS[userModal.action].tone}
                loading={actionSubmitting}
              >
                {USER_ACTION_LABELS[userModal.action].button}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(reportModal)}
        onClose={() => setReportModal(null)}
        title={reportModal?.mode === "resolve" ? "Raporu Çözümle" : "Raporu Reddet"}
        description={reportModal ? `${reportModal.report.targetType}:${reportModal.report.targetId}` : undefined}
      >
        {reportModal && (
          <form onSubmit={handleReportActionSubmit} className="space-y-4">
            {reportModal.mode === "resolve" && (
              <div>
                <label htmlFor="report-mod-action" className="mb-1.5 block text-xs font-medium text-muted">
                  Uygulanacak Moderasyon İşlemi
                </label>
                <select
                  id="report-mod-action"
                  value={modAction}
                  onChange={(e) => setModAction(e.target.value)}
                  className="min-h-10 w-full rounded-[10px] border border-border bg-bg px-3 text-sm text-text focus:border-accent focus:outline-none"
                >
                  <option value="none">Sadece raporu kapat (işlem yok)</option>
                  {reportModal.report.targetType === "list" && (
                    <>
                      <option value="hide_list">Listeyi gizle (private yap)</option>
                      <option value="delete_list">Listeyi sil</option>
                    </>
                  )}
                  {reportModal.report.targetType === "review" && (
                    <option value="delete_review">Yorumu sil</option>
                  )}
                  {reportModal.report.targetUserId && (
                    <>
                      <option value="restrict_user">Kullanıcının yazma erişimini kısıtla</option>
                      <option value="ban_user">Kullanıcıyı tam banla</option>
                    </>
                  )}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="report-resolution-note" className="mb-1.5 block text-xs font-medium text-muted">
                Karar Notu
              </label>
              <textarea
                id="report-resolution-note"
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="Karar notu (audit log'a yazılır)..."
                className="w-full rounded-[10px] border border-border bg-bg p-3 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setReportModal(null)} disabled={reportSubmitting}>
                İptal
              </Button>
              <Button
                type="submit"
                variant={reportModal.mode === "resolve" ? "primary" : "ghost"}
                loading={reportSubmitting}
              >
                {reportModal.mode === "resolve" ? "Çözümle" : "Reddet"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </main>
  );
}
