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

export default function ECinemaLobbyPage() {
  const router = useRouter();
  const { rooms, audioSettings, createRoom } = useAuvynt();

  const [filter, setFilter] = useState<"all" | "movie" | "game">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newContentType, setNewContentType] =
    useState<RoomContentType>("movie");
  const [newGameGenre, setNewGameGenre] = useState("Co-op Arcade");
  const [newSource, setNewSource] = useState("Authorized Creator Stream");
  const [newAccess, setNewAccess] = useState<"Public" | "Invite Link">(
    "Invite Link"
  );

  const roomTitleId = useId();
  const genreId = useId();
  const sourceId = useId();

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
    if (!newTitle.trim()) return;
    const room = createRoom({
      title: newTitle.trim(),
      contentType: newContentType,
      gameGenre: newContentType === "game" ? newGameGenre.trim() : undefined,
      sourceLabel:
        newSource.trim() ||
        (newContentType === "game"
          ? "Local Co-op Game Stream"
          : "Authorized Stream"),
      access: newAccess,
    });
    setNewTitle("");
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
          <Button
            variant="outline"
            render={<Link href="/account#ecinema-audio" />}
            className="h-10 rounded-full border-border px-4 text-xs font-medium shadow-none"
          >
            <Settings className="size-3.5" aria-hidden="true" />
            Audio Ducking:{" "}
            {audioSettings.autoDuckOnSpeech
              ? `On (${audioSettings.duckTargetPercent}%)`
              : "Off"}
          </Button>
          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-none hover:bg-primary/90"
          >
            <Plus className="size-4" aria-hidden="true" />
            Host Movie or Game
          </Button>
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

      {/* Host Movie or Game Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-2xl border border-border bg-background p-6 shadow-none sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Host Movie or Game in eCinema</DialogTitle>
            <DialogDescription>
              Launch a full-screen synchronized room and enter directly into
              the live view.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateRoom} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "movie", label: "Movie / Stream", icon: Film },
                  { id: "game", label: "Game Session", icon: Gamepad2 },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = newContentType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setNewContentType(item.id)}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium transition-colors",
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background hover:bg-muted"
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={roomTitleId}>
                {newContentType === "game"
                  ? "Game room title"
                  : "Movie room title"}
              </Label>
              <Input
                id={roomTitleId}
                required
                placeholder={
                  newContentType === "game"
                    ? "e.g., Friday Co-op Championship"
                    : "e.g., Sunday Film Club"
                }
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="h-11 rounded-xl shadow-none"
              />
            </div>

            {newContentType === "game" && (
              <div className="space-y-1.5">
                <Label htmlFor={genreId}>Game genre / mode</Label>
                <Input
                  id={genreId}
                  value={newGameGenre}
                  onChange={(e) => setNewGameGenre(e.target.value)}
                  className="h-11 rounded-xl shadow-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor={sourceId}>Authorized content source</Label>
              <Input
                id={sourceId}
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                className="h-11 rounded-xl shadow-none"
              />
            </div>

            <div className="flex gap-2">
              {(["Invite Link", "Public"] as const).map((acc) => (
                <button
                  key={acc}
                  type="button"
                  aria-pressed={newAccess === acc}
                  onClick={() => setNewAccess(acc)}
                  className={cn(
                    "flex-1 rounded-full border py-2 text-xs font-medium",
                    newAccess === acc
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background"
                  )}
                >
                  <Users className="mr-1.5 inline size-3" aria-hidden="true" />
                  {acc}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              className="h-11 w-full rounded-full bg-primary text-primary-foreground shadow-none"
            >
              {newContentType === "game"
                ? "Launch & Enter Game Room"
                : "Launch & Enter Watch Room"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
