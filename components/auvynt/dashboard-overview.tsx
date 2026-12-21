"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, Clapperboard, Gift, Wallet } from "lucide-react";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { Button } from "@/components/ui/button";

function OverviewLink({ href, icon: Icon, title, detail }: { href: string; icon: typeof CalendarDays; title: string; detail: string }) {
  return (
    <Link href={href} className="group flex items-center gap-3 rounded-2xl border border-border bg-background p-4 transition-colors hover:bg-[var(--auvynt-surface)]">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--auvynt-surface)] text-foreground"><Icon className="size-4" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{detail}</span>
      </span>
      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

export default function DashboardOverview() {
  const { user, events, registeredEventIds, rooms, transactions } = useAuvynt();
  const managedEvents = user ? events.filter((event) => event.organizerHandle === user.handle) : [];
  const hostedRooms = user ? rooms.filter((room) => room.hostHandle === user.handle) : [];
  const giftCount = user
    ? transactions.filter((gift) => gift.senderName === user.name || gift.recipientEmail.toLowerCase() === user.email.toLowerCase()).length
    : 0;

  return (
    <div className="space-y-8 sm:space-y-10">
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:pb-7">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Auvynt workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back, {user?.name.split(" ")[0]}.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">Everything you manage, gathered in one calm place.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button render={<Link href="/events/create" />} variant="outline" className="h-9 rounded-full border-border bg-background text-xs shadow-none"><CalendarDays className="size-3.5" aria-hidden="true" /> Create event</Button>
          <Button render={<Link href="/dashboard/ecinema" />} className="h-9 rounded-full bg-foreground text-xs text-background shadow-none"><Clapperboard className="size-3.5" aria-hidden="true" /> Host on eCinema</Button>
        </div>
      </header>

      <section aria-label="Workspace at a glance" className="grid gap-3 sm:grid-cols-2">
        <Link href="/dashboard/events" className="rounded-2xl border border-border bg-background p-5 transition-colors hover:bg-[var(--auvynt-surface)]">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarDays className="size-4" aria-hidden="true" /> Events</div>
          <p className="mt-4 text-2xl font-semibold tabular-nums">{managedEvents.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">managed by you · {registeredEventIds.length} RSVPs</p>
        </Link>
        <Link href="/dashboard/ecinema" className="rounded-2xl border border-border bg-background p-5 transition-colors hover:bg-[var(--auvynt-surface)]">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Clapperboard className="size-4" aria-hidden="true" /> eCinema rooms</div>
          <p className="mt-4 text-2xl font-semibold tabular-nums">{hostedRooms.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hostedRooms.filter((room) => room.isLive).length} live now</p>
        </Link>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div><h2 className="text-sm font-semibold">Your tools</h2><p className="mt-1 text-xs text-muted-foreground">Jump straight to what you need.</p></div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <OverviewLink href="/dashboard/events" icon={CalendarDays} title="Events" detail="Manage events and attendance" />
          <OverviewLink href="/dashboard/ecinema" icon={Clapperboard} title="eCinema" detail="Host local videos and watch parties" />
          <OverviewLink href="/dashboard/gifting" icon={Gift} title="Gifting" detail={`${giftCount} recent sent or received`} />
          <OverviewLink href="/dashboard/wallets" icon={Wallet} title="Wallets" detail="Review fiat and crypto balances" />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-[var(--auvynt-surface)] px-4 py-3.5 sm:px-5">
        <p className="text-xs text-muted-foreground">Profile, notifications, and account preferences</p>
        <Link href="/account" className="inline-flex items-center gap-1.5 text-xs font-medium">Account settings <ArrowRight className="size-3.5" aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
