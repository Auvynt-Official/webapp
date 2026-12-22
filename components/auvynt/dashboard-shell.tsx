"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clapperboard,
  ExternalLink,
  Gift,
  LayoutDashboard,
  LogOut,
  UserRound,
  Wallet,
} from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { AuvyntMark } from "@/components/auvynt/auvynt-brand";
import { AuthDialog } from "@/components/auvynt/auth-dialog";
import { PageTransition } from "@/components/auvynt/page-transition";
import { Button } from "@/components/ui/button";

const sections = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Events", href: "/dashboard/events", icon: CalendarDays },
  { label: "eCinema", href: "/dashboard/ecinema", icon: Clapperboard },
  { label: "Gifting", href: "/dashboard/gifting", icon: Gift },
  { label: "Wallets", href: "/dashboard/wallets", icon: Wallet },
];

function WorkspaceNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav aria-label="Workspace" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {sections.map(({ label, href, icon: Icon }) => {
        const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group inline-flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors md:w-full",
              active
                ? "bg-[#63dc38]/12 text-[var(--auvynt-green-ink)]"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
            {active && <span className="ml-auto hidden size-1.5 rounded-full bg-[#63dc38] md:block" aria-hidden="true" />}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, openAuthModal, signOut } = useAuvynt();

  if (!user) {
    return (
      <div className="min-h-dvh bg-[var(--auvynt-surface)]">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background px-5 sm:px-8">
          <Link href="/" aria-label="Auvynt home" className="inline-flex items-center gap-2.5">
            <AuvyntMark />
            <span className="text-sm font-semibold tracking-[0.16em]">AUVYNT</span>
            <span className="ml-1 border-l border-border pl-3 text-xs text-muted-foreground">Workspace</span>
          </Link>
          <Button variant="ghost" render={<Link href="/explore" />} className="rounded-full text-xs">
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to explore
          </Button>
        </header>
        <PageTransition className="px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-background px-6 py-10 text-center shadow-sm sm:px-10">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#63dc38]/12 text-[var(--auvynt-green-ink)]">
              <LayoutDashboard className="size-5" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">Your workspace, in one place</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Sign in to manage your events, eCinema rooms, gift activity, and account tools.
            </p>
            <Button onClick={() => openAuthModal("signin")} className="mt-6 rounded-full bg-foreground text-background">
              Sign in to continue <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </PageTransition>
        <AuthDialog />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--auvynt-surface)]">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" aria-label="Auvynt home" className="inline-flex shrink-0 items-center gap-2.5">
            <AuvyntMark />
            <span className="hidden text-sm font-semibold tracking-[0.16em] sm:inline">AUVYNT</span>
          </Link>
          <span className="h-6 border-l border-border" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Workspace</p>
            <p className="hidden text-[11px] text-muted-foreground sm:block">Your Auvynt activity and tools</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Button variant="ghost" render={<Link href="/" />} className="hidden rounded-full text-xs text-muted-foreground sm:inline-flex">
            <ExternalLink className="size-3.5" aria-hidden="true" /> View public site
          </Button>
          <Link href="/account" className="flex min-w-0 items-center gap-2 rounded-full border border-border bg-[var(--auvynt-surface)] p-1 pr-2.5 transition-colors hover:bg-muted" aria-label={`Account settings for ${user.name}`}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold tracking-wide text-background">{user.avatarInitials}</span>
            <span className="hidden max-w-32 truncate text-xs font-medium sm:block">{user.name}</span>
            <UserRound className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </Link>
          <Button type="button" variant="ghost" size="icon" onClick={signOut} aria-label="Sign out" className="size-9 rounded-full text-muted-foreground hover:text-foreground">
            <LogOut className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </header>

      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[1600px] flex-col md:flex-row">
        <aside className="border-b border-border bg-background/70 px-3 py-2 md:w-60 md:shrink-0 md:border-r md:border-b-0 md:px-3 md:py-6">
          <div className="mb-5 hidden px-3 md:block">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">Your space</p>
          </div>
          <WorkspaceNav pathname={pathname} />
          <div className="mt-8 hidden border-t border-border pt-4 md:block">
            <Link href="/account" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <UserRound className="size-4" aria-hidden="true" /> Account settings
            </Link>
            <Link href="/" className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <ArrowLeft className="size-4" aria-hidden="true" /> Back to Auvynt
            </Link>
          </div>
        </aside>
        <PageTransition className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          <div id="dashboard-content" className="mx-auto w-full max-w-6xl">{children}</div>
        </PageTransition>
      </div>
    </div>
  );
}
