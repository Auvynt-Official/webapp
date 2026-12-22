"use client";

import React, { Suspense } from "react";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/auvynt/site-header";
import { SiteFooter } from "@/components/auvynt/site-footer";

function ShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFullScreenRoom = pathname.startsWith("/ecinema/room/");
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  if (isFullScreenRoom) {
    return (
      <main id="main-content" tabIndex={-1} className="h-dvh w-full overflow-hidden outline-none">
        {children}
      </main>
    );
  }

  if (isDashboard) {
    return (
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
    );
  }

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
        </>
      }
    >
      <ShellContent>{children}</ShellContent>
    </Suspense>
  );
}
