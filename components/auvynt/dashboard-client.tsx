"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clapperboard,
  Clock3,
  CreditCard,
  FileVideo,
  Gift,
  LayoutDashboard,
  LockKeyhole,
  Plus,
  Radio,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const STREAMING_SERVICES = ["Netflix", "Prime Video", "Disney+", "YouTube"];

type WalletAsset = "USD" | "BTC" | "ETH";
type WalletAction = "Add funds" | "Transfer" | "Withdraw";

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export default function DashboardClient() {
  const router = useRouter();
  const {
    user,
    openAuthModal,
    events,
    registeredEventIds,
    rooms,
    transactions,
    createRoom,
  } = useAuvynt();

  const [hostDialogOpen, setHostDialogOpen] = useState(false);
  const [sourceMode, setSourceMode] = useState<"device" | "service">("device");
  const [roomTitle, setRoomTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [connectedServices, setConnectedServices] = useState<string[]>([]);
  const [selectedService, setSelectedService] = useState("");
  const [hostError, setHostError] = useState("");
  const [walletDialogOpen, setWalletDialogOpen] = useState(false);
  const [walletAsset, setWalletAsset] = useState<WalletAsset>("USD");
  const [walletAction, setWalletAction] = useState<WalletAction>("Add funds");
  const [walletAmount, setWalletAmount] = useState("");
  const [walletNotice, setWalletNotice] = useState("");
  const [demoWallet, setDemoWallet] = useState({ usd: 2480.5, btc: 0.042, eth: 1.24 });

  const roomTitleId = useId();
  const fileInputId = useId();
  const amountInputId = useId();

  const hostedEvents = user
    ? events.filter((event) => event.organizerHandle === user.handle)
    : [];
  const registrations = events.filter((event) =>
    registeredEventIds.includes(event.id)
  );
  const hostedRooms = user
    ? rooms.filter((room) => room.hostHandle === user.handle)
    : [];
  const myGifts = user
    ? transactions.filter((transaction) =>
        transaction.direction === "sent"
          ? transaction.senderName === user.name
          : transaction.recipientEmail.toLowerCase() === user.email.toLowerCase()
      )
    : [];
  const recentGifts = [...myGifts].slice(0, 4);
  const hostedAttendance = hostedEvents.reduce(
    (total, event) => total + event.attendingCount,
    0
  );

  const openWalletDialog = (asset: WalletAsset, action: WalletAction) => {
    setWalletAsset(asset);
    setWalletAction(action);
    setWalletAmount("");
    setWalletNotice("");
    setWalletDialogOpen(true);
  };

  const handleWalletAction = (event: React.FormEvent) => {
    event.preventDefault();
    const amount = Number(walletAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setWalletNotice("Enter an amount greater than zero.");
      return;
    }

    const sign = walletAction === "Add funds" ? 1 : -1;
    setDemoWallet((current) => {
      if (walletAsset === "USD") {
        return { ...current, usd: Math.max(0, current.usd + sign * amount) };
      }
      if (walletAsset === "BTC") {
        return { ...current, btc: Math.max(0, current.btc + sign * amount) };
      }
      return { ...current, eth: Math.max(0, current.eth + sign * amount) };
    });
    setWalletNotice("Demo balance updated in this session. No funds moved.");
    setWalletDialogOpen(false);
  };

  const toggleServiceConnection = (service: string) => {
    setConnectedServices((current) =>
      current.includes(service)
        ? current.filter((item) => item !== service)
        : [...current, service]
    );
    if (selectedService === service) setSelectedService("");
  };

  const handleHostRoom = (event: React.FormEvent) => {
    event.preventDefault();
    if (!roomTitle.trim()) {
      setHostError("Give your watch party a title to continue.");
      return;
    }
    if (sourceMode === "device" && !selectedFile) {
      setHostError("Choose a video file from this device first.");
      return;
    }
    if (sourceMode === "service" && !selectedService) {
      setHostError("Connect and select a streaming service first.");
      return;
    }

    const sourceLabel =
      sourceMode === "device"
        ? `Local device · ${selectedFile?.name}`
        : `${selectedService} watch party`;
    const room = createRoom({
      title: roomTitle.trim(),
      contentType: "movie",
      sourceLabel,
      access: "Invite Link",
    });
    setHostDialogOpen(false);
    router.push(`/ecinema/room/${room.id}`);
  };

  if (!user) {
    return (
      <PageTransition className="auvynt-container py-16 lg:py-20">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-[var(--auvynt-surface)] p-8 text-center sm:p-12">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-border bg-background">
            <LayoutDashboard className="size-5 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            Your Auvynt workspace
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Sign in to manage your events, eCinema rooms, gifts, and wallet
            overview from one place.
          </p>
          <Button
            type="button"
            onClick={() => openAuthModal("signin")}
            className="mt-6 h-10 rounded-full bg-foreground px-5 text-background"
          >
            Sign in to continue
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </PageTransition>
    );
  }

  const quickLinks = [
    {
      label: "Create an event",
      detail: "Publish a gathering",
      href: "/events/create",
      icon: CalendarDays,
    },
    {
      label: "Host on eCinema",
      detail: "Device or streaming service",
      action: () => setHostDialogOpen(true),
      icon: Clapperboard,
    },
    {
      label: "Send a gift",
      detail: "Make someone’s day",
      href: "/gifting",
      icon: Gift,
    },
    {
      label: "Wallets",
      detail: "Fiat and crypto overview",
      href: "#wallets",
      icon: Wallet,
    },
  ];

  const metrics = [
    {
      label: "Events managed",
      value: hostedEvents.length,
      detail: `${hostedAttendance.toLocaleString()} registrations` ,
      icon: CalendarDays,
      tone: "green",
    },
    {
      label: "eCinema rooms",
      value: hostedRooms.length,
      detail: `${hostedRooms.filter((room) => room.isLive).length} live now`,
      icon: Radio,
      tone: "violet",
    },
    {
      label: "Your RSVPs",
      value: registrations.length,
      detail: "Upcoming experiences",
      icon: Users,
      tone: "blue",
    },
    {
      label: "Gift activity",
      value: myGifts.length,
      detail: `${myGifts.filter((gift) => gift.direction === "received").length} received`,
      icon: Gift,
      tone: "amber",
    },
  ];

  return (
    <PageTransition className="auvynt-container py-8 sm:py-10 lg:py-12">
      <div className="grid gap-8 xl:grid-cols-[190px_minmax(0,1fr)] xl:gap-10">
        <aside className="xl:sticky xl:top-24 xl:h-fit">
          <div className="hidden items-center gap-3 px-2 xl:flex">
            <span className="flex size-9 items-center justify-center rounded-xl bg-foreground text-background">
              <LayoutDashboard className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold">Workspace</p>
              <p className="text-[10px] text-muted-foreground">Creator tools</p>
            </div>
          </div>
          <nav
            aria-label="Dashboard sections"
            className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-[var(--auvynt-surface)] p-1.5 xl:mt-7 xl:flex-col xl:gap-1 xl:overflow-visible xl:border-0 xl:bg-transparent xl:p-0"
          >
            {[
              { label: "Overview", href: "#overview", icon: LayoutDashboard },
              { label: "Events", href: "#events", icon: CalendarDays },
              { label: "eCinema", href: "#ecinema", icon: Clapperboard },
              { label: "Gifting", href: "#gifting", icon: Gift },
              { label: "Wallets", href: "#wallets", icon: Wallet },
              { label: "Settings", href: "/account", icon: Settings2 },
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={index === 0 ? "location" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors xl:w-full",
                    index === 0
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-background hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-7 hidden rounded-2xl border border-border bg-[var(--auvynt-surface)] p-4 xl:block">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                {user.avatarInitials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{user.name}</p>
                <p className="truncate text-[10px] capitalize text-muted-foreground">
                  {user.role} account
                </p>
              </div>
            </div>
            <Link
              href="/account"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Account settings <ChevronRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </aside>

        <div id="overview" className="min-w-0 space-y-7 sm:space-y-8">
          <header className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:pb-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-[var(--auvynt-surface)] px-3 py-1 text-[11px] font-medium text-muted-foreground">
                <Sparkles className="size-3.5 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
                Auvynt creator workspace
              </span>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                Welcome back, {user.name.split(" ")[0]}.
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
                Your events, watch parties, gifts, and balances — all in one
                place.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                render={<Link href="/events/create" />}
                variant="outline"
                className="h-10 rounded-full border-border bg-background px-4 text-xs shadow-none"
              >
                <Plus className="size-4" aria-hidden="true" />
                Create event
              </Button>
              <Button
                type="button"
                onClick={() => setHostDialogOpen(true)}
                className="h-10 rounded-full bg-foreground px-4 text-xs text-background shadow-none hover:bg-foreground/85"
              >
                <Clapperboard className="size-4" aria-hidden="true" />
                Host a watch party
              </Button>
            </div>
          </header>

          <section aria-label="Workspace summary" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              const toneClass = {
                green: "bg-[#63dc38]/12 text-[#3a9e20] dark:text-[#8ee86c]",
                violet: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
                blue: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
                amber: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
              }[metric.tone];
              return (
                <article
                  key={metric.label}
                  className="rounded-2xl border border-border bg-background p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {metric.label}
                    </span>
                    <span className={cn("flex size-8 items-center justify-center rounded-xl", toneClass)}>
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">
                    {metric.value}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {metric.detail}
                  </p>
                </article>
              );
            })}
          </section>

          <section aria-label="Quick actions" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              const content = (
                <>
                  <span className="flex size-9 items-center justify-center rounded-xl border border-border bg-[var(--auvynt-surface)] text-foreground transition-colors group-hover:border-foreground/20">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                      {item.detail}
                    </span>
                  </span>
                  <ArrowUpRight className="ml-auto size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                </>
              );
              const className = "group flex min-w-0 items-center gap-2.5 rounded-2xl border border-border bg-background p-3 text-left transition-colors hover:border-foreground/20 hover:bg-[var(--auvynt-surface)] sm:p-3.5";
              return item.href ? (
                <Link key={item.label} href={item.href} className={className}>
                  {content}
                </Link>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className={className}
                >
                  {content}
                </button>
              );
            })}
          </section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)] xl:gap-6">
            <section
              id="events"
              className="scroll-mt-24 rounded-3xl border border-border bg-background p-5 sm:p-6"
            >
              <SectionHeading
                title="Events you manage"
                description="Keep an eye on attendance and your upcoming programs."
                action={
                  <Link
                    href="/events/create"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1.5 text-[11px] font-medium transition-colors hover:bg-muted"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    New event
                  </Link>
                }
              />
              {hostedEvents.length ? (
                <div className="mt-5 divide-y divide-border">
                  {hostedEvents.slice(0, 4).map((event) => {
                    const capacity = Math.max(event.capacity, 1);
                    const occupancy = Math.min(
                      100,
                      Math.round((event.attendingCount / capacity) * 100)
                    );
                    return (
                      <article
                        key={event.id}
                        className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-[var(--auvynt-surface)]">
                          <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-semibold">{event.title}</h3>
                            <span className="rounded-full bg-[var(--auvynt-surface)] px-2 py-0.5 text-[9px] font-medium capitalize text-muted-foreground">
                              {event.status}
                            </span>
                          </div>
                          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <Clock3 className="size-3" aria-hidden="true" />
                            {event.dateLabel} · {event.timeLabel}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-[var(--auvynt-green)]"
                                style={{ width: `${occupancy}%` }}
                              />
                            </div>
                            <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                              {event.attendingCount}/{event.capacity}
                            </span>
                          </div>
                        </div>
                        <Link
                          href={`/events/${event.slug}`}
                          aria-label={`Manage ${event.title}`}
                          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <ChevronRight className="size-4" aria-hidden="true" />
                        </Link>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-border bg-[var(--auvynt-surface)]/50 px-5 py-7 text-center">
                  <CalendarDays className="mx-auto size-5 text-muted-foreground" aria-hidden="true" />
                  <p className="mt-2 text-xs font-medium">Your event studio is ready</p>
                  <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted-foreground">
                    Create an event to start managing registrations, capacity,
                    and attendee updates here.
                  </p>
                  <Button
                    render={<Link href="/events/create" />}
                    size="sm"
                    className="mt-4 rounded-full bg-foreground text-background"
                  >
                    Create your first event
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              )}
              <Link
                href="/events"
                className="mt-5 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Open event manager <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </section>

            <section
              id="wallets"
              className="scroll-mt-24 rounded-3xl border border-border bg-[var(--auvynt-surface)] p-5 sm:p-6"
            >
              <SectionHeading
                title="Wallet overview"
                description="Fiat and crypto balances in one place."
                action={
                  <span className="rounded-full border border-border bg-background px-2.5 py-1 text-[9px] font-medium text-muted-foreground">
                    Demo wallet
                  </span>
                }
              />
              <div className="mt-5 rounded-2xl bg-[#111411] p-4 text-white sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-white/10">
                      <CreditCard className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-medium text-white/75">Fiat balance</span>
                  </div>
                  <span className="text-[9px] font-medium uppercase tracking-wide text-white/45">USD</span>
                </div>
                <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums">
                  ${demoWallet.usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openWalletDialog("USD", "Add funds")}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[10px] font-semibold text-[#111411] transition-colors hover:bg-white/85"
                  >
                    <Plus className="size-3" aria-hidden="true" /> Add funds
                  </button>
                  <button
                    type="button"
                    onClick={() => openWalletDialog("USD", "Transfer")}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 px-3 text-[10px] font-medium text-white/80 transition-colors hover:bg-white/10"
                  >
                    <Send className="size-3" aria-hidden="true" /> Transfer
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {([
                  { asset: "BTC" as const, amount: demoWallet.btc, symbol: "₿" },
                  { asset: "ETH" as const, amount: demoWallet.eth, symbol: "Ξ" },
                ]).map((coin) => (
                  <button
                    key={coin.asset}
                    type="button"
                    onClick={() => openWalletDialog(coin.asset, "Transfer")}
                    className="rounded-2xl border border-border bg-background p-3 text-left transition-colors hover:border-foreground/20"
                  >
                    <span className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <span className="flex size-5 items-center justify-center rounded-full bg-[var(--auvynt-surface)] text-[10px] font-semibold text-foreground">
                          {coin.symbol}
                        </span>
                        {coin.asset}
                      </span>
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </span>
                    <span className="mt-2 block text-sm font-semibold tabular-nums">
                      {coin.amount.toFixed(coin.asset === "BTC" ? 3 : 2)} {coin.asset}
                    </span>
                  </button>
                ))}
              </div>
              {walletNotice && (
                <p role="status" className="mt-3 text-[10px] text-[var(--auvynt-green-ink)]">
                  {walletNotice}
                </p>
              )}
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-background/70 p-3 text-[10px] leading-relaxed text-muted-foreground">
                <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                Balances and wallet actions are frontend previews. No funds are
                stored or transferred.
              </div>
            </section>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)] xl:gap-6">
            <section
              id="ecinema"
              className="scroll-mt-24 rounded-3xl border border-border bg-background p-5 sm:p-6"
            >
              <SectionHeading
                title="Your eCinema rooms"
                description="Launch watch parties from a local video or a connected service."
                action={
                  <button
                    type="button"
                    onClick={() => setHostDialogOpen(true)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-foreground px-3 py-1.5 text-[10px] font-medium text-background transition-colors hover:bg-foreground/85"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Host
                  </button>
                }
              />
              {hostedRooms.length ? (
                <div className="mt-5 space-y-2.5">
                  {hostedRooms.slice(0, 3).map((room) => (
                    <Link
                      key={room.id}
                      href={`/ecinema/room/${room.id}`}
                      className="flex items-center gap-3 rounded-2xl border border-border p-3 transition-colors hover:bg-[var(--auvynt-surface)]"
                    >
                      <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#111411]">
                        <Clapperboard className="size-4 text-white/70" aria-hidden="true" />
                        {room.isLive && (
                          <span className="absolute right-1.5 bottom-1.5 size-1.5 rounded-full bg-[#63dc38]" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold">{room.title}</span>
                        <span className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Users className="size-3" aria-hidden="true" />
                          {room.viewerCount.toLocaleString()} watching
                          <span>·</span>
                          {room.sourceLabel}
                        </span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mt-5 grid gap-3 rounded-2xl border border-dashed border-border bg-[var(--auvynt-surface)]/50 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                      <FileVideo className="size-4 text-muted-foreground" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold">No rooms hosted yet</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        Pick a video file or set up a watch party with a service.
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setHostDialogOpen(true)}
                    className="rounded-full border-border bg-background text-[11px] shadow-none"
                  >
                    Open host setup
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {STREAMING_SERVICES.map((service) => {
                  const connected = connectedServices.includes(service);
                  return (
                    <button
                      key={service}
                      type="button"
                      aria-pressed={connected}
                      onClick={() => toggleServiceConnection(service)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-medium transition-colors",
                        connected
                          ? "border-[#63dc38]/40 bg-[#63dc38]/10 text-[var(--auvynt-green-ink)]"
                          : "border-border text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {connected ? (
                        <Check className="size-3" aria-hidden="true" />
                      ) : (
                        <Plus className="size-3" aria-hidden="true" />
                      )}
                      {service}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[9px] text-muted-foreground">
                Service connections are frontend previews; provider sign-in and playback are not connected.
              </p>
            </section>

            <section
              id="gifting"
              className="scroll-mt-24 rounded-3xl border border-border bg-[var(--auvynt-surface)] p-5 sm:p-6"
            >
              <SectionHeading
                title="Gifting activity"
                description="Recent gifts sent and received."
                action={
                  <Link
                    href="/gifting"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-[10px] font-medium transition-colors hover:bg-muted"
                  >
                    Open gifting <ArrowUpRight className="size-3" aria-hidden="true" />
                  </Link>
                }
              />
              {recentGifts.length ? (
                <div className="mt-4 space-y-1">
                  {recentGifts.map((gift) => {
                    const sent = gift.direction === "sent";
                    return (
                      <div key={gift.id} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                          {sent ? (
                            <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />
                          ) : (
                            <ArrowDownLeft className="size-4 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold">{gift.giftTitle}</span>
                          <span className="mt-0.5 block text-[10px] text-muted-foreground">
                            {sent ? `To ${gift.recipientName}` : `From ${gift.senderName}`} · {gift.createdAt}
                          </span>
                        </span>
                        <span className="text-xs font-semibold tabular-nums">
                          {sent ? "−" : "+"}${gift.amountUsd.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-border bg-background/60 p-5 text-center">
                  <Gift className="mx-auto size-5 text-muted-foreground" aria-hidden="true" />
                  <p className="mt-2 text-xs font-medium">Your gift activity will appear here</p>
                  <Link href="/gifting" className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
                    Browse gifts <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4">
                <div className="rounded-xl border border-border bg-background p-3">
                  <p className="text-[10px] text-muted-foreground">Sent</p>
                  <p className="mt-1 text-sm font-semibold tabular-nums">
                    {myGifts.filter((gift) => gift.direction === "sent").length}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background p-3">
                  <p className="text-[10px] text-muted-foreground">Received</p>
                  <p className="mt-1 text-sm font-semibold tabular-nums">
                    {myGifts.filter((gift) => gift.direction === "received").length}
                  </p>
                </div>
              </div>
            </section>
          </div>

          <section className="grid gap-4 rounded-3xl border border-border bg-[var(--auvynt-surface)] p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Keep your workspace in sync</h2>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
                  Update your profile, notification preferences, and creator settings from account settings.
                </p>
              </div>
            </div>
            <Button
              render={<Link href="/account" />}
              variant="outline"
              className="h-9 rounded-full border-border bg-background text-xs shadow-none"
            >
              Workspace settings
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          </section>
        </div>
      </div>

      <Dialog open={hostDialogOpen} onOpenChange={setHostDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl border border-border bg-background p-5 shadow-2xl sm:p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Set up an eCinema watch party</DialogTitle>
            <DialogDescription>
              Choose a local video or a connected service, then create your room.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleHostRoom} className="mt-2 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor={roomTitleId}>Room title</Label>
              <Input
                id={roomTitleId}
                value={roomTitle}
                onChange={(event) => setRoomTitle(event.target.value)}
                placeholder="Friday night screening"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[var(--auvynt-surface)] p-1">
              <button
                type="button"
                aria-pressed={sourceMode === "device"}
                onClick={() => {
                  setSourceMode("device");
                  setHostError("");
                }}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                  sourceMode === "device"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <FileVideo className="size-4" aria-hidden="true" />
                Local device
              </button>
              <button
                type="button"
                aria-pressed={sourceMode === "service"}
                onClick={() => {
                  setSourceMode("service");
                  setHostError("");
                }}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                  sourceMode === "service"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Radio className="size-4" aria-hidden="true" />
                Streaming service
              </button>
            </div>

            {sourceMode === "device" ? (
              <div className="rounded-2xl border border-dashed border-border bg-[var(--auvynt-surface)]/60 p-4">
                <Label htmlFor={fileInputId} className="flex cursor-pointer flex-col items-center py-3 text-center">
                  <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background">
                    <FileVideo className="size-4 text-muted-foreground" aria-hidden="true" />
                  </span>
                  <span className="mt-2 text-xs font-semibold">
                    {selectedFile ? selectedFile.name : "Choose a video from this device"}
                  </span>
                  <span className="mt-1 text-[10px] text-muted-foreground">
                    MP4, MOV, WebM, or another browser-supported format
                  </span>
                  <Input
                    id={fileInputId}
                    type="file"
                    accept="video/*"
                    onChange={(event) => {
                      setSelectedFile(event.target.files?.[0] ?? null);
                      setHostError("");
                    }}
                    className="mt-3 h-auto max-w-full cursor-pointer rounded-xl text-xs"
                  />
                </Label>
              </div>
            ) : (
              <div className="space-y-2">
                {STREAMING_SERVICES.map((service) => {
                  const connected = connectedServices.includes(service);
                  const selected = selectedService === service;
                  return (
                    <div
                      key={service}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border p-3 transition-colors",
                        selected ? "border-foreground/40 bg-[var(--auvynt-surface)]" : "border-border"
                      )}
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--auvynt-surface)] text-xs font-semibold">
                        {service === "Prime Video" ? "P" : service === "Disney+" ? "D+" : service.slice(0, 1)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold">{service}</span>
                        <span className="mt-0.5 block text-[10px] text-muted-foreground">
                          {connected ? "Ready for a synced watch party" : "Connect this service in the frontend preview"}
                        </span>
                      </span>
                      {connected ? (
                        <Button
                          type="button"
                          size="sm"
                          variant={selected ? "secondary" : "outline"}
                          onClick={() => {
                            setSelectedService(selected ? "" : service);
                            setHostError("");
                          }}
                          className="rounded-full text-[10px] shadow-none"
                        >
                          {selected ? "Selected" : "Select"}
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => toggleServiceConnection(service)}
                          className="rounded-full text-[10px] shadow-none"
                        >
                          Connect
                        </Button>
                      )}
                    </div>
                  );
                })}
                <p className="flex items-start gap-2 rounded-xl bg-[var(--auvynt-surface)] p-3 text-[10px] leading-relaxed text-muted-foreground">
                  <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  Service sign-in and synchronized playback are interface previews only.
                </p>
              </div>
            )}

            {hostError && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {hostError}
              </p>
            )}
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setHostDialogOpen(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-full bg-foreground text-background"
              >
                Create room
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={walletDialogOpen} onOpenChange={setWalletDialogOpen}>
        <DialogContent className="rounded-3xl border border-border bg-background p-5 shadow-2xl sm:max-w-md sm:p-6">
          <DialogHeader>
            <DialogTitle>{walletAction} {walletAsset} wallet</DialogTitle>
            <DialogDescription>
              Preview a wallet action. This frontend demo does not connect to payment or crypto networks.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleWalletAction} className="mt-3 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(["USD", "BTC", "ETH"] as const).map((asset) => (
                <button
                  key={asset}
                  type="button"
                  aria-pressed={walletAsset === asset}
                  onClick={() => setWalletAsset(asset)}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                    walletAsset === asset
                      ? "border-foreground bg-foreground text-background"
                      : "border-border hover:bg-muted"
                  )}
                >
                  {asset}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["Add funds", "Transfer", "Withdraw"] as const).map((action) => (
                <button
                  key={action}
                  type="button"
                  aria-pressed={walletAction === action}
                  onClick={() => setWalletAction(action)}
                  className={cn(
                    "rounded-xl border px-2 py-2 text-[10px] font-medium transition-colors",
                    walletAction === action
                      ? "border-foreground/30 bg-[var(--auvynt-surface)] text-foreground"
                      : "border-border text-muted-foreground hover:bg-muted"
                  )}
                >
                  {action}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={amountInputId}>Amount ({walletAsset})</Label>
              <Input
                id={amountInputId}
                type="number"
                min="0"
                step={walletAsset === "USD" ? "0.01" : "0.0001"}
                value={walletAmount}
                onChange={(event) => setWalletAmount(event.target.value)}
                placeholder={walletAsset === "USD" ? "25.00" : "0.01"}
                className="h-11 rounded-xl tabular-nums"
              />
            </div>
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-[10px] text-muted-foreground">Demo only · no real transaction</span>
              <Button type="submit" className="rounded-full bg-foreground text-background">
                Continue
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
