"use client";

import React, { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  Film,
  Gamepad2,
  Lock,
  Mic,
  Plus,
  Settings,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { RoomContentType } from "@/lib/auvynt-data";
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

const STREAMING_SERVICES = ["Netflix", "Prime Video", "Disney+", "YouTube", "Hulu", "Max", "Apple TV+"];

export default function ECinemaLobbyPage() {
  const router = useRouter();
  const { rooms, audioSettings, createRoom, user, openAuthModal } = useAuvynt();

  const [filter, setFilter] = useState<"all" | "movie" | "game">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newMediaTitle, setNewMediaTitle] = useState("");
  const [newContentType, setNewContentType] =
    useState<RoomContentType>("movie");
  const [newGameGenre, setNewGameGenre] = useState("");
  const [newService, setNewService] = useState(STREAMING_SERVICES[0]);
  const [newSourceMode, setNewSourceMode] = useState<"service" | "device">("service");
  const [newFile, setNewFile] = useState<File | null>(null);
  const [createError, setCreateError] = useState("");
  const [newAccess, setNewAccess] = useState<"Public" | "Invite Link">(
    "Invite Link"
  );

  const roomTitleId = useId();
  const genreId = useId();
  const mediaTitleId = useId();
  const serviceId = useId();
  const fileId = useId();

  const visibleRooms = rooms.filter(
    (room) => filter === "all" || room.contentType === filter
  );

  const handleCopyInvite = async (roomId: string) => {
    const url = `${window.location.origin}/ecinema/room/${roomId}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard restrictions
    }
    setCopiedId(roomId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal("signin");
      return;
    }
    if (!newTitle.trim()) {
      setCreateError("Give your room a name.");
      return;
    }
    if (newContentType === "movie" && newSourceMode === "service" && !newMediaTitle.trim()) {
      setCreateError("Enter the movie or show you want to watch.");
      return;
    }
    if (newContentType === "movie" && newSourceMode === "device" && !newFile) {
      setCreateError("Choose a local video file.");
      return;
    }
    if (newContentType === "game" && !newMediaTitle.trim()) {
      setCreateError("Enter the game you want to play.");
      return;
    }
    if (newContentType === "game" && !newMediaTitle.trim()) {
      setCreateError("Enter the game you want to play.");
      return;
    }
    const room = createRoom({
      title: newTitle.trim(),
      contentType: newContentType,
      gameGenre: newContentType === "game" ? newGameGenre.trim() : undefined,
      sourceLabel: newContentType === "game"
        ? `${newMediaTitle.trim()}${newGameGenre.trim() ? ` · ${newGameGenre.trim()}` : ""} (preview)`
        : newSourceMode === "device"
          ? `Local preview · ${newMediaTitle.trim()} · ${newFile?.name}`
          : `${newService} · ${newMediaTitle.trim()} (preview)`,
      access: newAccess,
    });
    setNewTitle("");
    setNewMediaTitle("");
    setNewGameGenre("");
    setNewFile(null);
    setCreateError("");
    setCreateOpen(false);
    router.push(`/ecinema/room/${room.id}`);
  };

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
            <span
              className="auvynt-status-dot size-1.5 rounded-full bg-[var(--auvynt-green)]"
              aria-hidden="true"
            />
            eCinema Rooms
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Watch. Play. Connect.
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm text-muted-foreground sm:text-base">
            Pick an active movie screening or game session to enter the
            full-screen eCinema room with voice, video, public &amp; private
            chat, and assignable playback controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user && <Button
            variant="outline"
            render={<Link href="/account#ecinema-audio" />}
            className="h-10 rounded-full border-border px-4 text-xs font-medium shadow-none"
          >
            <Settings className="size-3.5" aria-hidden="true" />
            Audio Ducking:{" "}
            {audioSettings.autoDuckOnSpeech
              ? `On (${audioSettings.duckTargetPercent}%)`
              : "Off"}
          </Button>}
          {user && <Button
            type="button"
            onClick={() => { setCreateError(""); setCreateOpen(true); }}
            className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-none hover:bg-primary/90"
          >
            <Plus className="size-4" aria-hidden="true" />
            Host Movie or Game
          </Button>}
        </div>
      </div>

      {/* Room Category Filters & Feature Summary */}
      <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div
          role="group"
          aria-label="Filter eCinema rooms"
          className="flex flex-wrap gap-2"
        >
          {[
            { id: "all" as const, label: `All Rooms (${rooms.length})` },
            {
              id: "movie" as const,
              label: `Movies & Streams (${rooms.filter((r) => r.contentType === "movie").length})`,
            },
            {
              id: "game" as const,
              label: `Game Sessions (${rooms.filter((r) => r.contentType === "game").length})`,
            },
          ].map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Mic className="size-3.5 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
            Voice + Auto-Ducking
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Video className="size-3.5 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
            Video &amp; Private Chat
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
            Authorized Sources
          </span>
        </div>
      </div>

      {/* Rooms Directory Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visibleRooms.map((room) => (
            <motion.article
              key={room.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -2 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-colors hover:border-foreground/30"
            >
              {/* Cover Preview */}
              <Link
                href={`/ecinema/room/${room.id}`}
                className="relative aspect-video w-full overflow-hidden bg-[#0d0f0d]"
              >
                <Image
                  src={room.posterImage}
                  alt={room.title}
                  fill
                  sizes="(max-width: 768px) 95vw, (max-width: 1200px) 45vw, 24vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-[#0a0b0a]/30"
                  aria-hidden="true"
                />

                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0a0b0a]/85 px-2.5 py-0.5 text-[11px] font-medium text-white">
                    {room.contentType === "game" ? (
                      <Gamepad2 className="size-3 text-[#63dc38]" aria-hidden="true" />
                    ) : (
                      <Film className="size-3 text-[#63dc38]" aria-hidden="true" />
                    )}
                    {room.contentType === "game" ? "Game" : "Movie"}
                  </span>
                  {room.isLive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e03131] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                      LIVE
                    </span>
                  )}
                </div>

                <div className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-[#0a0b0a]/85 px-2.5 py-0.5 text-[11px] font-medium text-white">
                  <Eye className="size-3" aria-hidden="true" />
                  {room.viewerCount.toLocaleString()}
                </div>
              </Link>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Host: {room.hostName}</span>
                    <span className="inline-flex items-center gap-1">
                      <Lock className="size-3" aria-hidden="true" />
                      {room.access}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
                    <Link
                      href={`/ecinema/room/${room.id}`}
                      className="hover:underline"
                    >
                      {room.title}
                    </Link>
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {room.contentType === "game"
                      ? `${room.gameGenre || "Arcade"} • ${room.gameMode || "Co-op Stream"}`
                      : room.sourceLabel}
                  </p>
                </div>

                <div className="space-y-3 border-t border-border pt-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span className="flex -space-x-1.5" aria-hidden="true">
                        {room.participants.slice(0, 3).map((p) => (
                          <span
                            key={p.id}
                            className="inline-flex size-6 items-center justify-center rounded-full border border-background bg-primary text-[9px] font-semibold text-primary-foreground"
                          >
                            {p.initials}
                          </span>
                        ))}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3" aria-hidden="true" />
                        {room.participants.length} in call
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      render={<Link href={`/ecinema/room/${room.id}`} />}
                      className="h-10 flex-1 rounded-full bg-primary text-xs font-medium text-primary-foreground shadow-none hover:bg-primary/90"
                    >
                      Enter Room
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={`Copy invite link for ${room.title}`}
                      onClick={() => handleCopyInvite(room.id)}
                      className="size-10 shrink-0 rounded-full border-border shadow-none"
                    >
                      {copiedId === room.id ? (
                        <Check
                          className="size-4 text-[var(--auvynt-green-ink)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      {visibleRooms.length === 0 && <p className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No rooms are available.</p>}

      {/* Host Movie or Game Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-border bg-background p-0 shadow-2xl sm:max-w-xl">
          <div className="border-b border-border bg-[var(--auvynt-surface)] p-5 pr-12 sm:p-6 sm:pr-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              {newContentType === "movie" ? <Film className="size-3.5" aria-hidden="true" /> : <Gamepad2 className="size-3.5" aria-hidden="true" />}
              eCinema room setup
            </span>
            <DialogHeader className="mt-3 gap-1.5">
              <DialogTitle className="text-xl font-semibold tracking-tight sm:text-2xl">Host a movie or game</DialogTitle>
              <DialogDescription className="max-w-md leading-relaxed">
                Set up a room and tell everyone what you plan to watch or play.
              </DialogDescription>
            </DialogHeader>
          </div>
          <form onSubmit={handleCreateRoom} className="space-y-5 p-5 sm:p-6">
            <fieldset>
              <legend className="mb-2 text-xs font-semibold">Choose a room type</legend>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: "movie", label: "Movie night", detail: "Watch a film or show", icon: Film },
                  { id: "game", label: "Game session", detail: "Play together", icon: Gamepad2 },
                ] as const).map((item) => {
                  const Icon = item.icon;
                  const active = newContentType === item.id;
                  return (
                    <button key={item.id} type="button" aria-pressed={active}
                      onClick={() => { setNewContentType(item.id); setCreateError(""); }}
                      className={cn("flex min-h-20 items-start gap-3 rounded-2xl border p-3 text-left transition-colors", active ? "border-[var(--auvynt-green-ink)] bg-[#63dc38]/10" : "border-border bg-background hover:bg-muted")}>
                      <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl", active ? "bg-background text-[var(--auvynt-green-ink)]" : "bg-[var(--auvynt-surface)] text-muted-foreground")}><Icon className="size-4" aria-hidden="true" /></span>
                      <span><span className="block text-xs font-semibold">{item.label}</span><span className="mt-1 block text-[10px] leading-relaxed text-muted-foreground">{item.detail}</span></span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={roomTitleId}>Room name</Label>
                <Input id={roomTitleId} required maxLength={100} placeholder="Friday night hangout" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="h-10 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={mediaTitleId}>{newContentType === "game" ? "Game title" : "Movie or show"}</Label>
                <Input id={mediaTitleId} required maxLength={120} placeholder={newContentType === "game" ? "What are you playing?" : "What are you watching?"} value={newMediaTitle} onChange={(e) => setNewMediaTitle(e.target.value)} className="h-10 rounded-xl" />
              </div>
            </div>

            {newContentType === "movie" ? (
              <div className="space-y-3 rounded-2xl border border-border bg-[var(--auvynt-surface)]/60 p-4">
                <div><p className="text-xs font-semibold">Content source</p><p className="mt-1 text-[10px] text-muted-foreground">Choose where the room host will open the title.</p></div>
                <div className="grid grid-cols-2 gap-2">
                  {(["service", "device"] as const).map((mode) => <button key={mode} type="button" aria-pressed={newSourceMode === mode} onClick={() => { setNewSourceMode(mode); setCreateError(""); }} className={cn("rounded-xl border px-3 py-2 text-xs font-medium", newSourceMode === mode ? "border-foreground bg-background text-foreground shadow-sm" : "border-border bg-transparent text-muted-foreground")}>{mode === "service" ? "Streaming service" : "Local video"}</button>)}
                </div>
                {newSourceMode === "service" ? <div className="space-y-1.5"><Label htmlFor={serviceId}>Streaming service</Label><select id={serviceId} value={newService} onChange={(e) => setNewService(e.target.value)} className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">{STREAMING_SERVICES.map((service) => <option key={service} value={service}>{service}</option>)}</select></div> : <div className="space-y-1.5"><Label htmlFor={fileId}>Choose a local video</Label><Input id={fileId} type="file" accept="video/*" onChange={(e) => { setNewFile(e.target.files?.[0] ?? null); setCreateError(""); }} className="rounded-xl bg-background text-xs" />{newFile && <p className="truncate text-[10px] text-muted-foreground">Selected: {newFile.name}</p>}</div>}
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor={genreId}>Game mode or genre <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Input id={genreId} placeholder="Co-op, racing, strategy…" value={newGameGenre} onChange={(e) => setNewGameGenre(e.target.value)} className="h-10 rounded-xl" />
              </div>
            )}

            <fieldset>
              <legend className="mb-2 text-xs font-semibold">Who can join?</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["Invite Link", "Public"] as const).map((access) => <button key={access} type="button" aria-pressed={newAccess === access} onClick={() => setNewAccess(access)} className={cn("flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors", newAccess === access ? "border-foreground bg-foreground text-background" : "border-border bg-background hover:bg-muted")}><Users className="size-3.5" aria-hidden="true" />{access}</button>)}
              </div>
            </fieldset>

            <div className="rounded-xl border border-border bg-[var(--auvynt-surface)] px-3.5 py-3 text-[10px] leading-relaxed text-muted-foreground">
              Streaming service catalogues, provider sign-in, local uploads, and live playback are not connected yet. This creates a room preview and records the selected title and source locally.
            </div>
            {createError && <p role="alert" className="text-xs font-medium text-destructive">{createError}</p>}
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)} className="rounded-full">Cancel</Button>
              <Button type="submit" className="rounded-full bg-foreground text-background">Create room preview <ArrowRight className="size-3.5" aria-hidden="true" /></Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
