"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Clapperboard,
  Gift,
  LayoutDashboard,
  Wallet,
} from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { Button } from "@/components/ui/button";

const sections = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Events", href: "/dashboard/events", icon: CalendarDays },
  { label: "eCinema", href: "/dashboard/ecinema", icon: Clapperboard },
  { label: "Gifting", href: "/dashboard/gifting", icon: Gift },
  { label: "Wallets", href: "/dashboard/wallets", icon: Wallet },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, openAuthModal } = useAuvynt();

  if (!user) {
    return (
      <PageTransition className="auvynt-container py-16 lg:py-20">
        <div className="mx-auto max-w-lg rounded-3xl border border-border bg-background px-6 py-10 text-center sm:px-10">
          <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-foreground text-background">
            <LayoutDashboard className="size-5" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Your Auvynt workspace</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Sign in to manage your events, eCinema rooms, gifts, and wallets.
          </p>
          <Button onClick={() => openAuthModal("signin")} className="mt-6 rounded-full bg-foreground text-background">
            Sign in to continue <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="auvynt-container py-7 sm:py-9 lg:py-11">
      <div className="grid gap-6 lg:grid-cols-[170px_minmax(0,1fr)] lg:gap-9">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="mb-4 hidden items-center gap-2.5 px-2 lg:flex">
            <span className="flex size-8 items-center justify-center rounded-xl bg-foreground text-background">
              <LayoutDashboard className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold">Workspace</p>
              <p className="text-[10px] text-muted-foreground">{user.name}</p>
            </div>
          </div>
          <nav aria-label="Workspace" className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-[var(--auvynt-surface)] p-1.5 lg:flex-col lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0">
            {sections.map(({ label, href, icon: Icon }) => {
              const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors lg:w-full",
                    active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:bg-background hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <div id="dashboard-content" className="min-w-0">{children}</div>
      </div>
    </PageTransition>
  );
}
