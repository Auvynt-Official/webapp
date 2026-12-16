"use client";

import React, { useId, useState } from "react";
import Image from "next/image";
import {
  Check,
  Copy,
  Eye,
  Lock,
  Pause,
  Play,
  Plus,
  Send,
  ShieldCheck,
  Users,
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

export default function ECinemaPage() {
  const { rooms, createRoom, toggleRoomPlay, sendRoomMessage } = useAuvynt();
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0]?.id ?? "");
  const [chatText, setChatText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newSource, setNewSource] = useState("Authorized Creator Stream");
  const [newAccess, setNewAccess] = useState<"Public" | "Invite Link">(
    "Invite Link"
  );

  const chatInputId = useId();
  const roomTitleId = useId();
  const sourceId = useId();

  const activeRoom =
    rooms.find((r) => r.id === selectedRoomId) ?? rooms[0] ?? null;

  const handleCopyInvite = async (roomId: string) => {
    const url = `${window.location.origin}/ecinema?room=${roomId}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback ignored in restricted environments
    }
    setCopiedId(roomId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !chatText.trim()) return;
    sendRoomMessage(activeRoom.id, chatText);
    setChatText("");
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const room = createRoom({
      title: newTitle.trim(),
      sourceLabel: newSource.trim() || "Authorized Stream",
      access: newAccess,
    });
    setSelectedRoomId(room.id);
    setNewTitle("");
    setCreateOpen(false);
  };

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
            <span className="auvynt-status-dot size-1.5 rounded-full bg-[#63dc38]" aria-hidden="true" />
            eCinema Shared Viewing
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Watch. Chat. Share. Together.
          </h1>
          <p className="mt-2 max-w-[56ch] text-sm text-muted-foreground sm:text-base">
            Create synchronized watch rooms, share an invite link, and enjoy
            real-time text communication with clear host and participant
            controls.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background shadow-none hover:bg-foreground/85"
        >
          <Plus className="size-4" aria-hidden="true" />
          Create Watch Room
        </Button>
      </div>

      {/* Room Switcher */}
      <div className="mt-6 flex flex-wrap gap-2.5">
        {rooms.map((room) => (
          <button
            key={room.id}
            type="button"
            aria-pressed={activeRoom?.id === room.id}
            onClick={() => setSelectedRoomId(room.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors",
              activeRoom?.id === room.id
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background hover:bg-muted"
            )}
          >
            {room.isLive && (
              <span
                className="auvynt-status-dot size-1.5 rounded-full bg-[#63dc38]"
                aria-hidden="true"
              />
            )}
            <span>{room.title}</span>
          </button>
        ))}
      </div>

      {activeRoom && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_0.55fr]">
          {/* Main Stage */}
          <div className="overflow-hidden rounded-2xl border border-border bg-[#0a0b0a] text-white">
            <div className="relative aspect-video bg-[#0d0f0d]">
              <Image
                src={activeRoom.posterImage}
                alt={activeRoom.title}
                fill
                sizes="(max-width: 1024px) 95vw, 52vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-[#0a0b0a]/70 px-4 py-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full border border-white/20 px-2.5 py-0.5 font-medium">
                    {activeRoom.sourceLabel}
                  </span>
                  <span className="text-white/75">
                    Host: {activeRoom.hostName}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5">
                    <Eye className="size-3" aria-hidden="true" />
                    {activeRoom.viewerCount.toLocaleString()}
                  </span>
                  {activeRoom.isLive && (
                    <span className="rounded-full bg-[#e03131] px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                      LIVE
                    </span>
                  )}
                </div>
              </div>

              {/* Synchronized Playback Controls */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-[#0a0b0a]/85 px-4 py-3">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label={
                      activeRoom.isPlaying ? "Pause room playback" : "Play room"
                    }
                    onClick={() => toggleRoomPlay(activeRoom.id)}
                    className="size-9 rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20"
                  >
                    {activeRoom.isPlaying ? (
                      <Pause className="size-4" aria-hidden="true" />
                    ) : (
                      <Play className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                  <span className="text-xs font-medium text-white/90">
                    {activeRoom.isPlaying
                      ? "Synchronized Playback Active"
                      : "Paused by Host"}
                  </span>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyInvite(activeRoom.id)}
                  className="h-8 rounded-full border-white/20 bg-white/10 text-xs text-white hover:bg-white/20"
                >
                  {copiedId === activeRoom.id ? (
                    <>
                      <Check className="size-3.5 text-[#63dc38]" aria-hidden="true" />
                      Invite Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      Copy Invite Link
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Room Metadata & Compliance Strip */}
            <div className="flex flex-col justify-between gap-3 border-t border-white/10 bg-[#111311] px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold">{activeRoom.title}</h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/65">
                  <ShieldCheck className="size-3.5 text-[#63dc38]" aria-hidden="true" />
                  Authorized sources only — Auvynt never hosts or distributes
                  unauthorized media.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-white/15 px-3 py-1 text-xs text-white/80 sm:self-auto">
                <Lock className="size-3" aria-hidden="true" />
                {activeRoom.access}
              </span>
            </div>
          </div>

          {/* Right Sidebar: Participants + Real-Time Text Chat */}
          <aside className="flex h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-background">
            <div className="border-b border-border p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Participants</h2>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="size-3.5" aria-hidden="true" />
                  {activeRoom.participants.length} active
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {activeRoom.participants.map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-[var(--auvynt-surface)] px-2.5 py-0.5 text-xs"
                  >
                    <span className="font-semibold">{p.name}</span>
                    {p.role === "Host" && (
                      <span className="text-[10px] font-semibold text-[#399e17]">
                        HOST
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {activeRoom.messages.map((msg) => (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                    {msg.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-semibold">
                        {msg.author}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {msg.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-foreground/90">
                      {msg.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-border p-3"
            >
              <Label htmlFor={chatInputId} className="visually-hidden">
                Send message to room chat
              </Label>
              <Input
                id={chatInputId}
                type="text"
                placeholder="Write a message..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                }}
                className="h-10 rounded-full border-border shadow-none"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Send message"
                className="size-10 shrink-0 rounded-full bg-foreground text-background shadow-none"
              >
                <Send className="size-4" aria-hidden="true" />
              </Button>
            </form>
          </aside>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-2xl border border-border bg-background p-6 shadow-none sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create eCinema Watch Room</DialogTitle>
            <DialogDescription>
              Start a synchronized room and invite friends with a shareable
              link.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateRoom} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor={roomTitleId}>Room title</Label>
              <Input
                id={roomTitleId}
                required
                placeholder="e.g., Sunday Film Club"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="h-11 rounded-xl shadow-none"
              />
            </div>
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
                  {acc}
                </button>
              ))}
            </div>
            <Button
              type="submit"
              className="h-11 w-full rounded-full bg-foreground text-background shadow-none"
            >
              Launch Watch Room
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
