"use client";

import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useAuth } from "@/context/AuthContext";

const PUBLIC_ROUTES = new Set(["/", "/login", "/privacy", "/terms", "/data-management"]);

export default function MainContentWrapper({ children }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const isFullscreen = PUBLIC_ROUTES.has(pathname) || !user;
  return (
    <main
      className={clsx(
        "min-w-0 w-full flex-1 transition-[margin] duration-200",
        !isFullscreen && "pt-[68px] pb-24 lg:ml-64 lg:w-[calc(100%-16rem)] lg:pb-8",
      )}
    >
      {children}
    </main>
  );
}
