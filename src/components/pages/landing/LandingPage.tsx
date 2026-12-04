"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import LandingVariantB from "./LandingVariantB";
import type { LandingItem, LandingLang } from "./types";

export default function LandingPage() {
  const { user, loginWithGoogle } = useAuth();
  const router = useRouter();
  const [lang, setLang] = useState<LandingLang>("tr");
  const [items, setItems] = useState<LandingItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetch(`/api/landing?lang=${lang}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.items)) return;
        setItems(data.items);
        setSelectedIndex((prev) => (prev < data.items.length ? prev : 0));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lang]);

  const handleShuffle = () => {
    if (items.length <= 1) return;
    setSelectedIndex((prev) => {
      let next = Math.floor(Math.random() * items.length);
      if (next === prev) next = (prev + 1) % items.length;
      return next;
    });
  };

  const handlePrimaryAction = () => {
    if (user) {
      router.push("/app");
      return;
    }
    loginWithGoogle();
  };

  return (
    <LandingVariantB
      lang={lang}
      onToggleLang={() => setLang((prev) => (prev === "tr" ? "en" : "tr"))}
      items={items}
      selectedItem={items[selectedIndex] || items[0] || null}
      onSelectItem={(index: number) => setSelectedIndex(index)}
      onShuffle={handleShuffle}
      onPrimaryAction={handlePrimaryAction}
      isSignedIn={Boolean(user)}
    />
  );
}
