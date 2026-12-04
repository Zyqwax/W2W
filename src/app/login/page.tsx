"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { translate } from "@/lib/i18n";
import LoginView from "@/components/pages/login/LoginView";

// ── Controller ──────────────────────────────────────────────────────────────
export default function LoginPage() {
  const { user, loading, loginWithGoogle } = useAuth();
  const router = useRouter();
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const [signingIn, setSigningIn] = useState(false);
  const [posters, setPosters] = useState<string[]>([]);
  const t = (key: string, values?: Record<string, any>) => translate(lang, key, values);

  useEffect(() => {
    if (!loading && user) {
      router.push("/app");
    }
  }, [user, loading, router]);

  useEffect(() => {
    let active = true;
    fetch(`/api/landing?lang=${lang}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.items)) return;
        const paths = data.items
          .map((item: any) => item?.posterPath)
          .filter((path: unknown): path is string => typeof path === "string" && path.length > 0)
          .slice(0, 9);
        setPosters(paths);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lang]);

  const handleLogin = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await loginWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-accent" role="status" aria-label="Loading" />
      </div>
    );
  }
  if (user) return null;

  return (
    <LoginView
      onLogin={handleLogin}
      signingIn={signingIn}
      lang={lang}
      onToggleLang={() => setLang((prev) => (prev === "tr" ? "en" : "tr"))}
      posters={posters}
      t={t}
    />
  );
}
