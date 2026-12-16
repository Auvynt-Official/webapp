"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Copy,
  Eye,
  Film,
  Gamepad2,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Send,
  Settings,
  ShieldCheck,
  Sliders,
  Users,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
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

function formatClock(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

type SideTab = "room" | "private" | "people";

export default function ECinemaPage() {
  const {
    rooms,
    audioSettings,
    createRoom,
    toggleRoomPlay,
    seekRoom,
    toggleParticipantControl,
    toggleParticipantMic,
    toggleParticipantCam,
    toggleParticipantSpeaking,
    sendRoomMessage,
    sendPrivateMessage,
  } = useAuvynt();

  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0]?.id ?? "");
  const [sideTab, setSideTab] = useState<SideTab>("room");
  const [privatePeerId, setPrivatePeerId] = useState<string>("p1");
  const [chatText, setChatText] = useState("");
  const [privateText, setPrivateText] = useState("");
  const [masterVolume, setMasterVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Interactive co-op game state
  const [gameScore, setGameScore] = useState(1240);
  const [targetPos, setTargetPos] = useState({ x: 52, y: 46 });

  // Create room modal state
  const [newTitle, setNewTitle] = useState("");
  const [newContentType, setNewContentType] =
    useState<RoomContentType>("movie");
  const [newGameGenre, setNewGameGenre] = useState("Co-op Arcade");
  const [newSource, setNewSource] = useState("Authorized Creator Stream");
  const [newAccess, setNewAccess] = useState<"Public" | "Invite Link">(
    "Invite Link"
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const chatInputId = useId();
  const privateInputId = useId();
  const seekSliderId = useId();
  const volumeSliderId = useId();
  const roomTitleId = useId();
  const genreId = useId();
  const sourceId = useId();

  const activeRoom =
    rooms.find((r) => r.id === selectedRoomId) ?? rooms[0] ?? null;

  const selfParticipant = activeRoom?.participants.find((p) => p.id === "self");
  const otherParticipants =
    activeRoom?.participants.filter((p) => p.id !== "self") ?? [];

  const activePrivatePeer =
    otherParticipants.find((p) => p.id === privatePeerId) ??
    otherParticipants[0] ??
    null;

  const activePrivateMessages =
    activeRoom && activePrivatePeer
      ? activeRoom.privateChats[activePrivatePeer.id] ?? []
      : [];

  const speakingParticipants =
    activeRoom?.participants.filter((p) => p.isSpeaking && p.micEnabled) ?? [];
  const someoneTalking = speakingParticipants.length > 0;
  const shouldDuck = someoneTalking && audioSettings.autoDuckOnSpeech && !muted;

  const effectiveVolume = muted
    ? 0
    : shouldDuck
      ? Math.max(
          5,
          Math.round((masterVolume * audioSettings.duckTargetPercent) / 100)
        )
      : masterVolume;

  const canControl = selfParticipant?.canControlPlayback ?? false;

  // Advance playback timer when room is playing
  useEffect(() => {
    if (!activeRoom || !activeRoom.isPlaying) return;
    const timer = setInterval(() => {
      seekRoom(
        activeRoom.id,
        activeRoom.progressSeconds + 1 >= activeRoom.durationSeconds
          ? 0
          : activeRoom.progressSeconds + 1
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [activeRoom, seekRoom]);

  // GSAP subtle stage transition when switching rooms
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el,
        { opacity: 0.85, scale: 0.992 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    });
    return () => mm.revert();
  }, [activeRoom?.id]);

  const handleCopyInvite = async (roomId: string) => {
    const url = `${window.location.origin}/ecinema?room=${roomId}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard restrictions
    }
    setCopiedId(roomId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendRoomChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !chatText.trim()) return;
    sendRoomMessage(activeRoom.id, chatText);
    setChatText("");
  };

  const handleSendPrivateChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !activePrivatePeer || !privateText.trim()) return;
    sendPrivateMessage(activeRoom.id, activePrivatePeer.id, privateText);
    setPrivateText("");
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
    setSelectedRoomId(room.id);
    setNewTitle("");
    setCreateOpen(false);
  };

  const handleHitGameTarget = () => {
    setGameScore((s) => s + 120);
    setTargetPos({
      x: 18 + Math.round(Math.random() * 64),
      y: 22 + Math.round(Math.random() * 48),
    });
  };

  return (
    <PageTransition className="auvynt-container py-10 lg:py-12">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
            <span
              className="auvynt-status-dot size-1.5 rounded-full bg-[var(--auvynt-green)]"
              aria-hidden="true"
            />
            eCinema Live Lounge
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Watch &amp; Play Together.
          </h1>
          <p className="mt-1.5 max-w-[60ch] text-sm text-muted-foreground">
            You&apos;re live inside the room with voice, video, public &amp;
            private chat, assignable playback controls, and game hosting.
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

      {/* Room Switcher */}
      <div
        role="group"
        aria-label="Active eCinema rooms"
        className="mt-5 flex flex-wrap gap-2"
      >
        {rooms.map((room) => {
          const active = activeRoom?.id === room.id;
          return (
            <button
              key={room.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelectedRoomId(room.id);
                const firstPeer = room.participants.find(
                  (p) => p.id !== "self"
                );
                if (firstPeer) setPrivatePeerId(firstPeer.id);
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {room.contentType === "game" ? (
                <Gamepad2 className="size-3.5" aria-hidden="true" />
              ) : (
                <Film className="size-3.5" aria-hidden="true" />
              )}
              <span>{room.title}</span>
              {room.isLive && (
                <span
                  className="auvynt-status-dot size-1.5 rounded-full bg-[#63dc38]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {activeRoom && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_0.55fr]">
          {/* LEFT: Main Media / Game Stage + Voice & Video Tiles */}
          <div className="space-y-5">
            <div
              ref={stageRef}
              className="overflow-hidden rounded-2xl border border-border bg-[#0a0b0a] text-white"
            >
              {/* Stage Canvas */}
              <div className="relative aspect-video bg-[#0d0f0d]">
                <Image
                  src={activeRoom.posterImage}
                  alt={activeRoom.title}
                  fill
                  sizes="(max-width: 1024px) 95vw, 52vw"
                  className={cn(
                    "object-cover transition-opacity duration-300",
                    activeRoom.isPlaying ? "opacity-100" : "opacity-65"
                  )}
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-[#0a0b0a]/30"
                  aria-hidden="true"
                />

                {/* Top Overlay Bar */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 bg-[#0a0b0a]/75 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-medium">
                      {activeRoom.contentType === "game" ? (
                        <>
                          <Gamepad2
                            className="size-3 text-[#63dc38]"
                            aria-hidden="true"
                          />
                          {activeRoom.gameGenre || "Game Session"}
                        </>
                      ) : (
                        <>
                          <Film
                            className="size-3 text-[#63dc38]"
                            aria-hidden="true"
                          />
                          {activeRoom.sourceLabel}
                        </>
                      )}
                    </span>
                    <span className="text-white/75">
                      Host: {activeRoom.hostName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <AnimatePresence>
                      {shouldDuck && (
                        <motion.span
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#63dc38]/60 bg-[#14290d]/90 px-2.5 py-0.5 text-[11px] font-medium text-[#8ee86c]"
                        >
                          <Volume2 className="size-3" aria-hidden="true" />
                          Ducked to {effectiveVolume}% (
                          {speakingParticipants[0]?.name.split(" ")[0]} talking)
                        </motion.span>
                      )}
                    </AnimatePresence>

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

                {/* Interactive Game Overlay when hosting a Game */}
                {activeRoom.contentType === "game" && (
                  <div className="absolute inset-x-0 top-12 bottom-20 z-10 flex flex-col justify-between p-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded-xl border border-white/15 bg-[#0a0b0a]/80 px-3 py-1.5 text-xs font-medium">
                        {activeRoom.gameMode || "Co-op Session"} • Score:{" "}
                        <span className="font-mono font-bold text-[#63dc38]">
                          {gameScore}
                        </span>
                      </span>
                      <span className="rounded-xl border border-white/15 bg-[#0a0b0a]/80 px-3 py-1.5 text-[11px] text-white/80">
                        Tap pulse target to sync score
                      </span>
                    </div>

                    <motion.button
                      type="button"
                      onClick={handleHitGameTarget}
                      animate={{
                        left: `${targetPos.x}%`,
                        top: `${targetPos.y}%`,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                      }}
                      whileTap={{ scale: 0.88 }}
                      aria-label="Hit co-op game target"
                      className="absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#63dc38] bg-[#0a0b0a]/85 text-xs font-bold text-[#63dc38]"
                    >
                      +120
                    </motion.button>
                  </div>
                )}

                {/* Paused Indicator */}
                {!activeRoom.isPlaying && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                    <span className="rounded-full border border-white/20 bg-[#0a0b0a]/85 px-4 py-1.5 text-xs font-semibold tracking-wide uppercase">
                      Paused
                    </span>
                  </div>
                )}

                {/* Bottom Transport & Seek Controls */}
                <div className="absolute inset-x-0 bottom-0 z-20 space-y-2 bg-[#0a0b0a]/90 px-4 py-3">
                  {/* Seek Bar */}
                  <div className="flex items-center gap-3">
                    <span className="w-12 font-mono text-[11px] text-white/75">
                      {formatClock(activeRoom.progressSeconds)}
                    </span>
                    <label htmlFor={seekSliderId} className="visually-hidden">
                      Seek playback position
                    </label>
                    <input
                      id={seekSliderId}
                      type="range"
                      min={0}
                      max={activeRoom.durationSeconds}
                      value={activeRoom.progressSeconds}
                      disabled={!canControl}
                      aria-valuetext={`${formatClock(activeRoom.progressSeconds)} of ${formatClock(activeRoom.durationSeconds)}`}
                      onChange={(e) =>
                        seekRoom(activeRoom.id, Number(e.target.value))
                      }
                      className="h-2 flex-1 cursor-pointer accent-[#63dc38] disabled:cursor-not-allowed disabled:opacity-45"
                    />
                    <span className="w-12 text-right font-mono text-[11px] text-white/75">
                      {formatClock(activeRoom.durationSeconds)}
                    </span>
                  </div>

                  {/* Buttons Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        disabled={!canControl}
                        aria-label={
                          activeRoom.isPlaying
                            ? "Pause playback"
                            : "Play playback"
                        }
                        onClick={() => toggleRoomPlay(activeRoom.id)}
                        className="size-8 rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                      >
                        {activeRoom.isPlaying ? (
                          <Pause className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="size-3.5" aria-hidden="true" />
                        )}
                      </Button>

                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        disabled={!canControl}
                        aria-label="Seek backward 10 seconds"
                        onClick={() =>
                          seekRoom(
                            activeRoom.id,
                            activeRoom.progressSeconds - 10
                          )
                        }
                        className="size-8 rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                      >
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                      </Button>

                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        disabled={!canControl}
                        aria-label="Seek forward 10 seconds"
                        onClick={() =>
                          seekRoom(
                            activeRoom.id,
                            activeRoom.progressSeconds + 10
                          )
                        }
                        className="size-8 rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                      >
                        <RotateCw className="size-3.5" aria-hidden="true" />
                      </Button>

                      {/* Volume + Ducking Meter */}
                      <div className="ml-2 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={muted ? "Unmute audio" : "Mute audio"}
                          onClick={() => setMuted((m) => !m)}
                          className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
                        >
                          {muted ? (
                            <VolumeX className="size-3.5" aria-hidden="true" />
                          ) : (
                            <Volume2 className="size-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <label
                          htmlFor={volumeSliderId}
                          className="visually-hidden"
                        >
                          Media volume
                        </label>
                        <input
                          id={volumeSliderId}
                          type="range"
                          min={0}
                          max={100}
                          value={masterVolume}
                          aria-valuetext={`${effectiveVolume}% effective volume`}
                          onChange={(e) => {
                            setMuted(false);
                            setMasterVolume(Number(e.target.value));
                          }}
                          className="h-1.5 w-20 cursor-pointer accent-[#63dc38]"
                        />
                        <span className="w-10 font-mono text-[11px] text-white/80">
                          {effectiveVolume}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px]",
                          canControl
                            ? "border-[#63dc38]/50 text-[#8ee86c]"
                            : "border-white/15 text-white/60"
                        )}
                      >
                        {canControl
                          ? "You have pause & seek control"
                          : "View-only (control not assigned)"}
                      </span>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopyInvite(activeRoom.id)}
                        className="h-8 rounded-full border-white/20 bg-white/10 text-xs text-white hover:bg-white/20"
                      >
                        {copiedId === activeRoom.id ? (
                          <>
                            <Check
                              className="size-3.5 text-[#63dc38]"
                              aria-hidden="true"
                            />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" aria-hidden="true" />
                            Invite Link
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Room Info Strip */}
              <div className="flex flex-col justify-between gap-3 border-t border-white/10 bg-[#111311] px-5 py-3.5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-semibold">
                    {activeRoom.title}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/65">
                    <ShieldCheck
                      className="size-3.5 text-[#63dc38]"
                      aria-hidden="true"
                    />
                    Authorized sources only •{" "}
                    {audioSettings.autoDuckOnSpeech
                      ? `Media auto-reduces to ${audioSettings.duckTargetPercent}% when someone speaks`
                      : "Auto-ducking disabled in Settings"}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-white/15 px-3 py-1 text-xs text-white/80 sm:self-auto">
                  <Lock className="size-3" aria-hidden="true" />
                  {activeRoom.access}
                </span>
              </div>
            </div>

            {/* VOICE & VIDEO PARTICIPANT TILES */}
            <section aria-labelledby="voice-video-heading">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="voice-video-heading"
                  className="flex items-center gap-2 text-sm font-semibold"
                >
                  <Video className="size-4 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
                  Voice &amp; Video Participants (
                  {activeRoom.participants.length})
                </h2>

                {selfParticipant && (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        selfParticipant.micEnabled ? "outline" : "destructive"
                      }
                      onClick={() =>
                        toggleParticipantMic(activeRoom.id, "self")
                      }
                      className="h-8 rounded-full text-xs shadow-none"
                    >
                      {selfParticipant.micEnabled ? (
                        <Mic className="size-3.5" aria-hidden="true" />
                      ) : (
                        <MicOff className="size-3.5" aria-hidden="true" />
                      )}
                      {selfParticipant.micEnabled ? "Mic On" : "Muted"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        selfParticipant.camEnabled ? "outline" : "secondary"
                      }
                      onClick={() =>
                        toggleParticipantCam(activeRoom.id, "self")
                      }
                      className="h-8 rounded-full text-xs shadow-none"
                    >
                      {selfParticipant.camEnabled ? (
                        <Video className="size-3.5" aria-hidden="true" />
                      ) : (
                        <VideoOff className="size-3.5" aria-hidden="true" />
                      )}
                      {selfParticipant.camEnabled ? "Cam On" : "Cam Off"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        toggleParticipantSpeaking(activeRoom.id, "self")
                      }
                      className={cn(
                        "h-8 rounded-full text-xs shadow-none",
                        selfParticipant.isSpeaking
                          ? "bg-[#63dc38] font-semibold text-[#0a0b0a] hover:bg-[#57ce2d]"
                          : "bg-primary text-primary-foreground"
                      )}
                    >
                      {selfParticipant.isSpeaking ? "Speaking..." : "Push to Talk"}
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {activeRoom.participants.map((p) => {
                  const speaking = p.isSpeaking && p.micEnabled;
                  return (
                    <motion.div
                      key={p.id}
                      layout
                      className={cn(
                        "relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3 transition-colors",
                        speaking
                          ? "border-[#63dc38] bg-[#111b0f] text-white"
                          : "border-border bg-[#121412] text-white"
                      )}
                    >
                      {/* Simulated Camera Feed Area */}
                      <div className="flex h-20 items-center justify-center rounded-xl border border-white/10 bg-[#1a1d1a]">
                        {p.camEnabled ? (
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={cn(
                                "flex size-10 items-center justify-center rounded-full border text-xs font-bold",
                                speaking
                                  ? "border-[#63dc38] bg-[#63dc38]/20 text-[#63dc38]"
                                  : "border-white/25 bg-white/10 text-white"
                              )}
                            >
                              {p.initials}
                            </span>
                            {speaking && (
                              <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                                {[0, 1, 2].map((bar) => (
                                  <motion.span
                                    key={bar}
                                    animate={{ height: ["35%", "100%", "40%"] }}
                                    transition={{
                                      repeat: Infinity,
                                      duration: 0.55,
                                      delay: bar * 0.12,
                                    }}
                                    className="w-1 rounded-full bg-[#63dc38]"
                                  />
                                ))}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1 text-white/45">
                            <VideoOff className="size-4" aria-hidden="true" />
                            <span className="text-[10px]">Camera off</span>
                          </div>
                        )}
                      </div>

                      {/* Name & Quick Mic/Speak Controls */}
                      <div className="mt-2.5 flex items-center justify-between gap-1.5">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold">
                            {p.name}
                          </p>
                          <p className="text-[10px] text-white/60">
                            {p.role}
                            {p.canControlPlayback ? " • Controller" : ""}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={
                            speaking
                              ? `Stop ${p.name} speaking simulation`
                              : `Simulate ${p.name} talking`
                          }
                          onClick={() =>
                            toggleParticipantSpeaking(activeRoom.id, p.id)
                          }
                          className={cn(
                            "flex size-7 shrink-0 items-center justify-center rounded-full border text-[10px] transition-colors",
                            speaking
                              ? "border-[#63dc38] bg-[#63dc38] text-[#0a0b0a]"
                              : p.micEnabled
                                ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                                : "border-destructive/50 bg-destructive/20 text-white/75"
                          )}
                        >
                          {p.micEnabled ? (
                            <Mic className="size-3.5" aria-hidden="true" />
                          ) : (
                            <MicOff className="size-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT: Room Chat / Private Chat / People & Controls */}
          <aside className="flex h-[620px] flex-col overflow-hidden rounded-2xl border border-border bg-background">
            {/* Animated Tab Switcher */}
            <div
              role="tablist"
              aria-label="Room communication panels"
              className="grid grid-cols-3 border-b border-border bg-[var(--auvynt-surface)] p-1.5"
            >
              {[
                { id: "room" as SideTab, label: "Room Chat", icon: MessageSquare },
                { id: "private" as SideTab, label: "Private", icon: Lock },
                { id: "people" as SideTab, label: "Controls", icon: Sliders },
              ].map((tabItem) => {
                const Icon = tabItem.icon;
                const active = sideTab === tabItem.id;
                return (
                  <button
                    key={tabItem.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSideTab(tabItem.id)}
                    className={cn(
                      "relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition-colors",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="ecinema-side-tab"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-xl border border-border bg-background"
                      />
                    )}
                    <Icon className="relative z-10 size-3.5" aria-hidden="true" />
                    <span className="relative z-10">{tabItem.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: PUBLIC ROOM CHAT */}
            {sideTab === "room" && (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  <AnimatePresence initial={false}>
                    {activeRoom.messages.map((msg) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-start gap-2.5"
                      >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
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
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <form
                  onSubmit={handleSendRoomChat}
                  className="flex items-center gap-2 border-t border-border p-3"
                >
                  <Label htmlFor={chatInputId} className="visually-hidden">
                    Send message to room chat
                  </Label>
                  <Input
                    id={chatInputId}
                    type="text"
                    placeholder="Message everyone in room..."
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
                    aria-label="Send room message"
                    className="size-10 shrink-0 rounded-full bg-primary text-primary-foreground shadow-none"
                  >
                    <Send className="size-4" aria-hidden="true" />
                  </Button>
                </form>
              </>
            )}

            {/* TAB 2: 1-TO-1 PRIVATE CHAT */}
            {sideTab === "private" && (
              <>
                <div className="border-b border-border p-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Direct Message Participant
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {otherParticipants.map((peer) => {
                      const selected = activePrivatePeer?.id === peer.id;
                      const count =
                        activeRoom.privateChats[peer.id]?.length ?? 0;
                      return (
                        <button
                          key={peer.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setPrivatePeerId(peer.id)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                            selected
                              ? "border-foreground bg-foreground text-background"
                              : "border-border bg-background hover:bg-muted"
                          )}
                        >
                          <span>{peer.name.split(" ")[0]}</span>
                          {count > 0 && (
                            <span className="text-[10px] opacity-75">
                              ({count})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {activePrivateMessages.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
                      Start a private 1-on-1 conversation with{" "}
                      <span className="font-semibold text-foreground">
                        {activePrivatePeer?.name}
                      </span>
                      . Only the two of you can see these messages.
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {activePrivateMessages.map((msg) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={cn(
                            "flex flex-col gap-0.5 rounded-xl border p-3 text-sm",
                            msg.authorId === "self"
                              ? "ml-6 border-[var(--auvynt-green-ink)]/40 bg-accent text-accent-foreground"
                              : "mr-6 border-border bg-[var(--auvynt-surface)]"
                          )}
                        >
                          <div className="flex items-center justify-between text-[11px] opacity-75">
                            <span className="font-semibold">{msg.author}</span>
                            <span>{msg.timestamp}</span>
                          </div>
                          <p>{msg.text}</p>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>

                <form
                  onSubmit={handleSendPrivateChat}
                  className="flex items-center gap-2 border-t border-border p-3"
                >
                  <Label htmlFor={privateInputId} className="visually-hidden">
                    Send private message
                  </Label>
                  <Input
                    id={privateInputId}
                    type="text"
                    placeholder={
                      activePrivatePeer
                        ? `Private message to ${activePrivatePeer.name.split(" ")[0]}...`
                        : "Select a participant"
                    }
                    value={privateText}
                    onChange={(e) => setPrivateText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.nativeEvent.isComposing) return;
                    }}
                    className="h-10 rounded-full border-border shadow-none"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    aria-label="Send private message"
                    className="size-10 shrink-0 rounded-full bg-primary text-primary-foreground shadow-none"
                  >
                    <Send className="size-4" aria-hidden="true" />
                  </Button>
                </form>
              </>
            )}

            {/* TAB 3: PEOPLE & PLAYBACK CONTROL ASSIGNMENT */}
            {sideTab === "people" && (
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                <div className="rounded-xl border border-border bg-[var(--auvynt-surface)] p-3 text-xs text-muted-foreground">
                  <p className="font-semibold text-foreground">
                    Playback &amp; Seek Delegation
                  </p>
                  <p className="mt-0.5">
                    Assign or revoke pause, play, and timeline seeking control
                    for any participant in this room.
                  </p>
                </div>

                <ul className="space-y-2.5">
                  {activeRoom.participants.map((p) => (
                    <li
                      key={p.id}
                      className="space-y-2.5 rounded-xl border border-border p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                            {p.initials}
                          </span>
                          <div>
                            <p className="text-xs font-semibold">{p.name}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {p.role} • {p.handle}
                            </p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                            p.canControlPlayback
                              ? "border-[var(--auvynt-green-ink)]/40 bg-accent text-accent-foreground"
                              : "border-border text-muted-foreground"
                          )}
                        >
                          {p.canControlPlayback ? "Can Control" : "Viewer"}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          type="button"
                          size="xs"
                          variant={p.canControlPlayback ? "outline" : "default"}
                          onClick={() =>
                            toggleParticipantControl(activeRoom.id, p.id)
                          }
                          className="rounded-full text-[11px] shadow-none"
                        >
                          {p.canControlPlayback
                            ? "Revoke Pause/Seek"
                            : "Assign Pause/Seek"}
                        </Button>

                        {p.id !== "self" && (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setPrivatePeerId(p.id);
                              setSideTab("private");
                            }}
                            className="rounded-full text-[11px] shadow-none"
                          >
                            Private Chat
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Host Movie or Game Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-2xl border border-border bg-background p-6 shadow-none sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Host Movie or Game in eCinema</DialogTitle>
            <DialogDescription>
              Launch a synchronized screening or interactive co-op game room and
              invite others via link.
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
                {newContentType === "game" ? "Game room title" : "Movie room title"}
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
                ? "Launch Game Room"
                : "Launch Watch Room"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
