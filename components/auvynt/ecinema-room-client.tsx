"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  ChevronUp,
  Check,
  Copy,
  Eye,
  Film,
  Gamepad2,
  LayoutGrid,
  Lock,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  MoreHorizontal,
  Minimize2,
  Pause,
  PhoneOff,
  Play,
  RotateCcw,
  RotateCw,
  Send,
  Settings,
  Sliders,
  Users,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { cn } from "cn";
import { AuvyntMark } from "@/components/auvynt/auvynt-brand";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { Button } from "@/components/ui/button";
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

type DrawerTab = "room" | "private" | "people";

export function ECinemaRoomClient({ roomId }: { roomId: string }) {
  const router = useRouter();
  const {
    rooms,
    audioSettings,
    toggleRoomPlay,
    seekRoom,
    toggleParticipantControl,
    toggleParticipantMic,
    toggleParticipantCam,
    toggleParticipantSpeaking,
    sendRoomMessage,
    sendPrivateMessage,
  } = useAuvynt();

  const room = rooms.find((r) => r.id === roomId) ?? rooms[0] ?? null;

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("room");
  const [viewMode, setViewMode] = useState<"stage" | "grid">("stage");
  const [participantsVisible, setParticipantsVisible] = useState(false);
  const [controlsTucked, setControlsTucked] = useState(false);
  const [moreControlsOpen, setMoreControlsOpen] = useState(false);
  const [tuckedControlPosition, setTuckedControlPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [privatePeerId, setPrivatePeerId] = useState<string>("");
  const [chatText, setChatText] = useState("");
  const [privateText, setPrivateText] = useState("");
  const [masterVolume, setMasterVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Interactive game mode state
  const [gameScore, setGameScore] = useState(1240);
  const [targetPos, setTargetPos] = useState({ x: 52, y: 45 });

  const stageRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const tuckControlRef = useRef<HTMLButtonElement>(null);
  const chatInputId = useId();
  const privateInputId = useId();
  const seekSliderId = useId();
  const volumeSliderId = useId();
  const moreControlsId = useId();

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(document.fullscreenElement === roomRef.current);
    };
    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreenState);
  }, []);

  const toggleFullscreen = async () => {
    const roomElement = roomRef.current;
    if (!roomElement) return;
    try {
      if (document.fullscreenElement === roomElement) {
        await document.exitFullscreen();
      } else {
        await roomElement.requestFullscreen();
      }
    } catch {
      // Keep the room usable when fullscreen is unavailable or denied.
    }
  };

  const tuckControls = () => {
    const bounds = tuckControlRef.current?.getBoundingClientRect();
    if (bounds) {
      setTuckedControlPosition({
        x: (bounds.left + bounds.width / 2) / window.innerWidth,
        y: (bounds.top + bounds.height / 2) / window.innerHeight,
      });
    }
    setMoreControlsOpen(false);
    setControlsTucked(true);
  };

  const selfParticipant = room?.participants.find((p) => p.id === "self");
  const otherParticipants =
    room?.participants.filter((p) => p.id !== "self") ?? [];

  const activePrivatePeer =
    otherParticipants.find((p) => p.id === privatePeerId) ??
    otherParticipants[0] ??
    null;

  const activePrivateMessages =
    room && activePrivatePeer
      ? room.privateChats[activePrivatePeer.id] ?? []
      : [];

  const speakingParticipants =
    room?.participants.filter((p) => p.isSpeaking && p.micEnabled) ?? [];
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

  // Synced playback timer
  useEffect(() => {
    if (!room || !room.isPlaying) return;
    const timer = setInterval(() => {
      seekRoom(
        room.id,
        room.progressSeconds + 1 >= room.durationSeconds
          ? 0
          : room.progressSeconds + 1
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [room, seekRoom]);

  // Subtle GSAP stage entry
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el,
        { opacity: 0.75, scale: 0.99 },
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
  }, [room?.id]);

  if (!room) {
    return (
      <div className="flex h-dvh w-full flex-col items-center justify-center bg-[#0a0b0a] p-6 text-center text-white">
        <h1 className="text-2xl font-bold">Room not found</h1>
        <p className="mt-2 text-sm text-white/65">
          This eCinema session may have ended.
        </p>
        <Button
          render={<Link href="/ecinema" />}
          className="mt-5 rounded-full bg-[#63dc38] px-6 text-[#0a0b0a]"
        >
          Back to eCinema Lobby
        </Button>
      </div>
    );
  }

  const handleCopyInvite = async () => {
    const url = `${window.location.origin}/ecinema/room/${room.id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendRoomChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    sendRoomMessage(room.id, chatText);
    setChatText("");
  };

  const handleSendPrivateChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePrivatePeer || !privateText.trim()) return;
    sendPrivateMessage(room.id, activePrivatePeer.id, privateText);
    setPrivateText("");
  };

  const handleHitGameTarget = () => {
    setGameScore((s) => s + 120);
    setTargetPos({
      x: 18 + Math.round(Math.random() * 64),
      y: 22 + Math.round(Math.random() * 48),
    });
  };

  const toggleDrawerTab = (tab: DrawerTab) => {
    const isMobile = window.matchMedia("(max-width: 1023px)").matches;
    const isOpen = isMobile ? mobileDrawerOpen : drawerOpen;
    if (isOpen && drawerTab === tab) {
      setDrawerOpen(false);
      setMobileDrawerOpen(false);
    } else {
      setDrawerTab(tab);
      setDrawerOpen(true);
      setMobileDrawerOpen(true);
    }
  };

  return (
    <div
      ref={roomRef}
      className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#0a0b0a] text-white"
    >
      {!isFullscreen && (
        <>
      {/* TOP ROOM STUDIO HEADER */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/ecinema"
            aria-label="Return to eCinema lobby"
            className="inline-flex shrink-0 items-center gap-2 rounded-full py-1 pr-2 text-white transition-opacity hover:opacity-80"
          >
            <AuvyntMark inverted className="h-5 w-7" />
          </Link>

          <span className="h-4 w-px bg-white/15" aria-hidden="true" />

          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium">
              {room.contentType === "game" ? (
                <Gamepad2 className="size-3 text-[#63dc38]" aria-hidden="true" />
              ) : (
                <Film className="size-3 text-[#63dc38]" aria-hidden="true" />
              )}
              {room.contentType === "game" ? "Game" : "Movie"}
            </span>
            <h1 className="truncate text-sm font-semibold">{room.title}</h1>
            {room.isLive && (
              <span className="shrink-0 rounded-full bg-[#e03131] px-2 py-0.5 text-[10px] font-semibold uppercase">
                LIVE
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <AnimatePresence>
            {shouldDuck && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="hidden items-center gap-1.5 rounded-full border border-[#63dc38]/60 bg-[#14290d] px-3 py-1 text-[11px] font-medium text-[#8ee86c] md:inline-flex"
              >
                <Volume2 className="size-3" aria-hidden="true" />
                <span>
                  Ducked to {effectiveVolume}% (
                  {speakingParticipants[0]?.name.split(" ")[0]} talking)
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/80 sm:inline-flex">
            <Eye className="size-3.5" aria-hidden="true" />
            {room.viewerCount.toLocaleString()}
          </span>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleCopyInvite}
            className="h-8 rounded-full border-white/15 bg-white/5 px-3 text-xs text-white hover:bg-white/15"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-[#63dc38]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3.5" aria-hidden="true" />
                Invite
              </>
            )}
          </Button>

          <Link
            href="/account#ecinema-audio"
            title="Audio ducking settings"
            aria-label="Open eCinema audio ducking settings"
            className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/85 transition-colors hover:bg-white/15"
          >
            <Settings className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>
        </>
      )}

      {/* MAIN MEET / ZOOM WORKSPACE */}
      <motion.div
        initial={false}
        animate={{
          paddingBottom: isFullscreen ? 0 : controlsTucked ? 64 : 80,
        }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "flex min-h-0",
          isFullscreen
            ? "absolute inset-0 gap-0 p-0"
            : "relative flex-1 gap-3 p-3"
        )}
      >
        {/* LEFT/CENTER STAGE AREA */}
        <div
          ref={stageRef}
          className={cn(
            "flex min-w-0 flex-col",
            isFullscreen
              ? "absolute inset-0"
              : "relative flex-1 gap-3"
          )}
        >
          {viewMode === "stage" ? (
            <>
              {/* FULL-THEATRE SCREENING / GAME STAGE */}
              <motion.div
                ref={playerRef}
                layout
                transition={{ layout: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } }}
                className={cn(
                  "relative flex w-full flex-none flex-col overflow-hidden border border-white/10 bg-[#0d0f0d] transition-[aspect-ratio] duration-300",
                  isFullscreen
                    ? "h-full w-full max-h-none aspect-auto rounded-none border-0"
                    : controlsTucked
                      ? "max-h-full aspect-[1.7/1] rounded-2xl"
                      : "max-h-full aspect-video rounded-2xl"
                )}
              >
                <Image
                  src={room.posterImage}
                  alt={room.title}
                  fill
                  preload
                  sizes="80vw"
                  className={cn(
                    "object-cover transition-opacity duration-300",
                    room.isPlaying ? "opacity-100" : "opacity-55"
                  )}
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-[#0a0b0a]/25"
                  aria-hidden="true"
                />

                {/* Top Stage Telemetry */}
                <div className="relative z-10 flex items-center justify-between gap-2 px-4 py-3">
                  <span className="rounded-full border border-white/15 bg-[#0a0b0a]/80 px-3 py-1 text-xs text-white/85">
                    {room.sourceLabel} • Host: {room.hostName}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11px] font-medium",
                      canControl
                        ? "border-[#63dc38]/60 bg-[#0a0b0a]/85 text-[#8ee86c]"
                        : "border-white/15 bg-[#0a0b0a]/80 text-white/70"
                    )}
                  >
                    {canControl
                      ? "You have Pause & Seek Control"
                      : "View-only (Control not assigned)"}
                  </span>
                </div>

                {/* Interactive Game Stage Overlay when hosting a Game */}
                {room.contentType === "game" && (
                  <div className="relative z-10 flex flex-1 flex-col justify-between px-4 pb-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded-xl border border-white/15 bg-[#0a0b0a]/85 px-3 py-1.5 text-xs font-medium">
                        {room.gameGenre || "Arcade"} • Co-op Score:{" "}
                        <span className="font-mono font-bold text-[#63dc38]">
                          {gameScore}
                        </span>
                      </span>
                      <span className="rounded-xl border border-white/15 bg-[#0a0b0a]/85 px-3 py-1.5 text-[11px] text-white/80">
                        Click the live pulse target to score together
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
                      className="absolute flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#63dc38] bg-[#0a0b0a]/85 text-xs font-bold text-[#63dc38]"
                    >
                      +120
                    </motion.button>
                  </div>
                )}

                {!room.isPlaying && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                    <span className="rounded-full border border-white/20 bg-[#0a0b0a]/85 px-5 py-2 text-xs font-semibold tracking-widest uppercase">
                      Paused
                    </span>
                  </div>
                )}

                {/* Integrated Bottom Seek & Volume Bar */}
                <div className="absolute inset-x-3 bottom-3 z-20 mx-auto max-w-3xl space-y-2 rounded-2xl border border-white/15 bg-[#090b09]/75 px-4 py-3 shadow-2xl shadow-black/30 backdrop-blur-xl sm:inset-x-5 sm:bottom-5">
                  <div className="flex items-center gap-3">
                    <span className="w-12 font-mono text-[11px] text-white/75">
                      {formatClock(room.progressSeconds)}
                    </span>
                    <label htmlFor={seekSliderId} className="visually-hidden">
                      Seek playback position
                    </label>
                    <input
                      id={seekSliderId}
                      type="range"
                      min={0}
                      max={room.durationSeconds}
                      value={room.progressSeconds}
                      disabled={!canControl}
                      aria-valuetext={`${formatClock(room.progressSeconds)} of ${formatClock(room.durationSeconds)}`}
                      onChange={(e) =>
                        seekRoom(room.id, Number(e.target.value))
                      }
                      className="h-2 flex-1 cursor-pointer accent-[#63dc38] disabled:cursor-not-allowed disabled:opacity-45"
                    />
                    <span className="w-12 text-right font-mono text-[11px] text-white/75">
                      {formatClock(room.durationSeconds)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canControl}
                        aria-label={
                          room.isPlaying ? "Pause playback" : "Play playback"
                        }
                        onClick={() => toggleRoomPlay(room.id)}
                        className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                      >
                        {room.isPlaying ? (
                          <Pause className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={!canControl}
                        aria-label="Seek backward 10 seconds"
                        onClick={() =>
                          seekRoom(room.id, room.progressSeconds - 10)
                        }
                        className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                      >
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={!canControl}
                        aria-label="Seek forward 10 seconds"
                        onClick={() =>
                          seekRoom(room.id, room.progressSeconds + 10)
                        }
                        className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40"
                      >
                        <RotateCw className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Volume & Ducking Readout */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={muted ? "Unmute audio" : "Mute audio"}
                        onClick={() => setMuted((m) => !m)}
                        className="flex size-7 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
                      >
                        {muted ? (
                          <VolumeX className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Volume2 className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <label htmlFor={volumeSliderId} className="visually-hidden">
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
                        className="h-1.5 w-24 cursor-pointer accent-[#63dc38]"
                      />
                      <span className="w-10 font-mono text-[11px] text-white/85">
                        {effectiveVolume}%
                      </span>
                      <span className="hidden text-[11px] text-white/55 sm:inline">
                        {audioSettings.autoDuckOnSpeech
                          ? `• Auto-duck ${audioSettings.duckTargetPercent}%`
                          : "• Ducking off"}
                      </span>
                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-label={
                          isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                        }
                        className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
                      >
                        {isFullscreen ? (
                          <Minimize2 className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Maximize2 className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* BOTTOM FILMSTRIP: VOICE & VIDEO TILES */}
              <AnimatePresence initial={false}>
                {participantsVisible && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="absolute bottom-24 left-3 z-20 grid w-[min(520px,calc(100%-1.5rem))] grid-cols-2 gap-2 sm:left-5 sm:grid-cols-4"
              >
                {room.participants.map((p) => {
                  const speaking = p.isSpeaking && p.micEnabled;
                  return (
                    <motion.div
                      key={p.id}
                      layout
                      className={cn(
                        "relative flex h-20 flex-col justify-between overflow-hidden rounded-xl border p-2.5 transition-colors sm:h-24",
                        speaking
                          ? "border-[#63dc38] bg-[#111b0f]"
                          : "border-white/10 bg-[#141614]"
                      )}
                    >
                      <div className="flex flex-1 items-center justify-center">
                        {p.camEnabled ? (
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "flex size-9 items-center justify-center rounded-full border text-xs font-bold",
                                speaking
                                  ? "border-[#63dc38] bg-[#63dc38]/20 text-[#63dc38]"
                                  : "border-white/20 bg-white/10 text-white"
                              )}
                            >
                              {p.initials}
                            </span>
                            {speaking && (
                              <span
                                className="flex h-4 items-end gap-0.5"
                                aria-hidden="true"
                              >
                                {[0, 1, 2].map((bar) => (
                                  <motion.span
                                    key={bar}
                                    animate={{ height: ["30%", "100%", "35%"] }}
                                    transition={{
                                      repeat: Infinity,
                                      duration: 0.5,
                                      delay: bar * 0.12,
                                    }}
                                    className="w-1 rounded-full bg-[#63dc38]"
                                  />
                                ))}
                              </span>
                            )}
                          </div>
                        ) : (
                          <VideoOff
                            className="size-4 text-white/40"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate text-[11px] font-medium text-white/90">
                          {p.name}
                          {p.canControlPlayback ? " • Ctrl" : ""}
                        </span>
                        <button
                          type="button"
                          aria-label={
                            speaking
                              ? `Stop ${p.name} talking simulation`
                              : `Simulate ${p.name} talking`
                          }
                          onClick={() =>
                            toggleParticipantSpeaking(room.id, p.id)
                          }
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                            speaking
                              ? "border-[#63dc38] bg-[#63dc38] text-[#0a0b0a]"
                              : p.micEnabled
                                ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                                : "border-destructive/50 bg-destructive/20 text-white/75"
                          )}
                        >
                          {p.micEnabled ? (
                            <Mic className="size-3" aria-hidden="true" />
                          ) : (
                            <MicOff className="size-3" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            /* GOOGLE MEET / ZOOM PARTICIPANTS GRID VIEW */
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#141614] px-4 py-2 text-xs">
                <span className="font-medium text-white/90">
                  Now {room.isPlaying ? "Playing" : "Paused"}: {room.title} (
                  {formatClock(room.progressSeconds)} /{" "}
                  {formatClock(room.durationSeconds)})
                </span>
                <span className="font-mono text-white/75">
                  Vol {effectiveVolume}%
                </span>
              </div>
              <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                {room.participants.map((p) => {
                  const speaking = p.isSpeaking && p.micEnabled;
                  return (
                    <motion.div
                      key={p.id}
                      layout
                      className={cn(
                        "relative flex flex-col justify-between rounded-2xl border p-5 transition-colors",
                        speaking
                          ? "border-[#63dc38] bg-[#111b0f]"
                          : "border-white/10 bg-[#141614]"
                      )}
                    >
                      <div className="flex items-center justify-between text-xs text-white/60">
                        <span>{p.role}</span>
                        {p.canControlPlayback && (
                          <span className="rounded-full border border-[#63dc38]/40 px-2.5 py-0.5 text-[10px] text-[#8ee86c]">
                            Pause &amp; Seek Control
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col items-center gap-3">
                        <span
                          className={cn(
                            "flex size-20 items-center justify-center rounded-full border text-xl font-bold",
                            speaking
                              ? "border-[#63dc38] bg-[#63dc38]/20 text-[#63dc38]"
                              : "border-white/20 bg-white/10 text-white"
                          )}
                        >
                          {p.initials}
                        </span>
                        {!p.camEnabled && (
                          <span className="text-xs text-white/50">
                            Camera off
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{p.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            toggleParticipantSpeaking(room.id, p.id)
                          }
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs",
                            speaking
                              ? "border-[#63dc38] bg-[#63dc38] font-semibold text-[#0a0b0a]"
                              : "border-white/15 bg-white/10 text-white"
                          )}
                        >
                          {p.micEnabled ? (
                            <Mic className="size-3.5" aria-hidden="true" />
                          ) : (
                            <MicOff className="size-3.5" aria-hidden="true" />
                          )}
                          {speaking ? "Speaking" : "Test Voice"}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* COLLAPSIBLE RIGHT SIDE DRAWER */}
        <AnimatePresence initial={false}>
          {drawerOpen && (
            <motion.aside
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "z-30 flex flex-col overflow-hidden border border-white/10 bg-[#121412]/95 shadow-2xl shadow-black/40 backdrop-blur-xl",
                drawerOpen ? "lg:flex" : "lg:hidden",
                mobileDrawerOpen ? "flex" : "hidden",
                isFullscreen
                  ? "fixed inset-x-3 top-3 bottom-20 rounded-2xl sm:inset-x-auto sm:right-3 sm:w-[min(360px,calc(100vw-1.5rem))]"
                  : "fixed inset-x-3 top-16 bottom-24 rounded-2xl sm:inset-x-auto sm:right-4 sm:w-[min(360px,calc(100vw-2rem))] lg:static lg:h-auto lg:w-[360px] lg:shrink-0"
              )}
            >
              <div className="flex items-center justify-between border-b border-white/10 p-2">
                <div
                  role="tablist"
                  aria-label="Room communication panels"
                  className="grid flex-1 grid-cols-3 gap-1"
                >
                  {[
                    { id: "room" as DrawerTab, label: "Chat", icon: MessageSquare },
                    { id: "private" as DrawerTab, label: "Private", icon: Lock },
                    { id: "people" as DrawerTab, label: "People", icon: Sliders },
                  ].map((tabItem) => {
                    const Icon = tabItem.icon;
                    const active = drawerTab === tabItem.id;
                    return (
                      <button
                        key={tabItem.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setDrawerTab(tabItem.id)}
                        className={cn(
                          "relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium transition-colors",
                          active
                            ? "text-white"
                            : "text-white/55 hover:text-white"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="room-drawer-tab"
                            className="absolute inset-0 rounded-xl border border-white/15 bg-white/10"
                          />
                        )}
                        <Icon
                          className="relative z-10 size-3.5"
                          aria-hidden="true"
                        />
                        <span className="relative z-10">{tabItem.label}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  aria-label="Close side panel"
                  onClick={() => {
                    setDrawerOpen(false);
                    setMobileDrawerOpen(false);
                  }}
                  className="ml-1 flex size-8 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              {/* PUBLIC ROOM CHAT */}
              {drawerTab === "room" && (
                <>
                  <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    <AnimatePresence initial={false}>
                      {room.messages.map((msg) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-start gap-2.5"
                        >
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px] font-semibold text-white">
                            {msg.initials}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2">
                              <span className="text-xs font-semibold text-white">
                                {msg.author}
                              </span>
                              <span className="text-[10px] text-white/50">
                                {msg.timestamp}
                              </span>
                            </div>
                            <p className="mt-0.5 text-sm text-white/85">
                              {msg.text}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  <form
                    onSubmit={handleSendRoomChat}
                    className="flex items-center gap-2 border-t border-white/10 p-3"
                  >
                    <Label htmlFor={chatInputId} className="visually-hidden">
                      Send message to everyone
                    </Label>
                    <Input
                      id={chatInputId}
                      type="text"
                      placeholder="Send message to everyone..."
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing) return;
                      }}
                      className="h-10 rounded-full border-white/15 bg-white/5 text-white shadow-none placeholder:text-white/45"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      aria-label="Send room message"
                      className="size-10 shrink-0 rounded-full bg-[#63dc38] text-[#0a0b0a] shadow-none hover:bg-[#57ce2d]"
                    >
                      <Send className="size-4" aria-hidden="true" />
                    </Button>
                  </form>
                </>
              )}

              {/* PRIVATE 1-ON-1 CHAT */}
              {drawerTab === "private" && (
                <>
                  <div className="border-b border-white/10 p-3">
                    <p className="mb-2 text-[11px] font-semibold tracking-wider text-white/55 uppercase">
                      Private 1-on-1 Chat
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {otherParticipants.map((peer) => {
                        const selected = activePrivatePeer?.id === peer.id;
                        const count =
                          room.privateChats[peer.id]?.length ?? 0;
                        return (
                          <button
                            key={peer.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setPrivatePeerId(peer.id)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                              selected
                                ? "border-[#63dc38] bg-[#63dc38] text-[#0a0b0a]"
                                : "border-white/15 bg-white/5 text-white hover:bg-white/15"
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
                      <div className="rounded-xl border border-dashed border-white/15 p-5 text-center text-xs text-white/60">
                        Start a private thread with{" "}
                        <span className="font-semibold text-white">
                          {activePrivatePeer?.name ?? "a participant"}
                        </span>
                        .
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
                                ? "ml-6 border-[#63dc38]/40 bg-[#14290d] text-white"
                                : "mr-6 border-white/15 bg-white/5 text-white"
                            )}
                          >
                            <div className="flex items-center justify-between text-[11px] text-white/60">
                              <span className="font-semibold text-white">
                                {msg.author}
                              </span>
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
                    className="flex items-center gap-2 border-t border-white/10 p-3"
                  >
                    <Label htmlFor={privateInputId} className="visually-hidden">
                      Send private message
                    </Label>
                    <Input
                      id={privateInputId}
                      type="text"
                      placeholder={
                        activePrivatePeer
                          ? `DM ${activePrivatePeer.name.split(" ")[0]}...`
                          : "Select participant"
                      }
                      value={privateText}
                      onChange={(e) => setPrivateText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing) return;
                      }}
                      className="h-10 rounded-full border-white/15 bg-white/5 text-white shadow-none placeholder:text-white/45"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      aria-label="Send private message"
                      className="size-10 shrink-0 rounded-full bg-[#63dc38] text-[#0a0b0a] shadow-none hover:bg-[#57ce2d]"
                    >
                      <Send className="size-4" aria-hidden="true" />
                    </Button>
                  </form>
                </>
              )}

              {/* PEOPLE & PLAYBACK DELEGATION */}
              {drawerTab === "people" && (
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/70">
                    <p className="font-semibold text-white">
                      Playback &amp; Seek Delegation
                    </p>
                    <p className="mt-0.5">
                      Assign or revoke pause, play, and seek control for anyone
                      in this call.
                    </p>
                  </div>

                  <ul className="space-y-2.5">
                    {room.participants.map((p) => (
                      <li
                        key={p.id}
                        className="space-y-2.5 rounded-xl border border-white/10 bg-white/5 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-8 items-center justify-center rounded-full bg-white/15 text-[11px] font-semibold text-white">
                              {p.initials}
                            </span>
                            <div>
                              <p className="text-xs font-semibold text-white">
                                {p.name}
                              </p>
                              <p className="text-[11px] text-white/60">
                                {p.role} • {p.handle}
                              </p>
                            </div>
                          </div>
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                              p.canControlPlayback
                                ? "border-[#63dc38]/50 bg-[#14290d] text-[#8ee86c]"
                                : "border-white/15 text-white/60"
                            )}
                          >
                            {p.canControlPlayback ? "Controller" : "Viewer"}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              toggleParticipantControl(room.id, p.id)
                            }
                            className={cn(
                              "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
                              p.canControlPlayback
                                ? "border-white/20 bg-transparent text-white hover:bg-white/10"
                                : "border-[#63dc38] bg-[#63dc38] text-[#0a0b0a]"
                            )}
                          >
                            {p.canControlPlayback
                              ? "Revoke Pause/Seek"
                              : "Assign Pause/Seek"}
                          </button>

                          {p.id !== "self" && (
                            <button
                              type="button"
                              onClick={() => {
                                setPrivatePeerId(p.id);
                                setDrawerTab("private");
                              }}
                              className="rounded-full border border-white/20 px-3 py-1 text-[11px] font-medium text-white hover:bg-white/10"
                            >
                              Private Chat
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </motion.div>

      {/* BOTTOM GOOGLE MEET / ZOOM CONTROL DOCK */}
      {controlsTucked ? (
        <button
          type="button"
          aria-label="Reveal call controls"
          onClick={() => setControlsTucked(false)}
          style={{
            left: `${(tuckedControlPosition?.x ?? 0.5) * 100}vw`,
            top: `${(tuckedControlPosition?.y ?? 0.9) * 100}vh`,
          }}
          className="fixed z-40 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#111411]/90 text-white/80 shadow-2xl shadow-black/50 ring-1 ring-white/5 backdrop-blur-xl transition-colors hover:text-white"
        >
          <ChevronUp className="size-4" aria-hidden="true" />
        </button>
      ) : (
      <footer
        className={cn(
          "fixed left-1/2 z-40 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#111411]/90 px-3 py-2 shadow-[0_16px_48px_rgba(0,0,0,0.55)] ring-1 ring-white/5 backdrop-blur-2xl lg:left-[calc(50%_-_180px)]",
          isFullscreen ? "top-3 bottom-auto" : "top-auto bottom-3"
        )}
      >

        {/* Center Call Controls */}
        <div className="flex items-center justify-center gap-2">
          {selfParticipant && (
            <>
              <button
                type="button"
                aria-label={
                  selfParticipant.micEnabled
                    ? "Mute microphone"
                    : "Unmute microphone"
                }
                title={selfParticipant.micEnabled ? "Mute" : "Unmute"}
                onClick={() => toggleParticipantMic(room.id, "self")}
                className={cn(
                  "flex size-10 items-center justify-center rounded-full border transition-colors",
                  selfParticipant.micEnabled
                    ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                    : "border-destructive bg-destructive text-white"
                )}
              >
                {selfParticipant.micEnabled ? (
                  <Mic className="size-4" aria-hidden="true" />
                ) : (
                  <MicOff className="size-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                aria-label={
                  selfParticipant.camEnabled
                    ? "Turn off camera"
                    : "Turn on camera"
                }
                title={selfParticipant.camEnabled ? "Camera off" : "Camera on"}
                onClick={() => toggleParticipantCam(room.id, "self")}
                className={cn(
                  "flex size-10 items-center justify-center rounded-full border transition-colors",
                  selfParticipant.camEnabled
                    ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                    : "border-destructive bg-destructive text-white"
                )}
              >
                {selfParticipant.camEnabled ? (
                  <Video className="size-4" aria-hidden="true" />
                ) : (
                  <VideoOff className="size-4" aria-hidden="true" />
                )}
              </button>

            </>
          )}

          <button
            type="button"
            aria-label="Toggle Room Chat"
            title="Room chat"
            onClick={() => toggleDrawerTab("room")}
            className={cn(
              "flex size-10 items-center justify-center rounded-full border transition-colors",
              drawerOpen && drawerTab === "room"
                ? "border-[#63dc38] bg-[#63dc38]/20 text-[#63dc38]"
                : "border-white/15 bg-white/10 text-white hover:bg-white/20"
            )}
          >
            <MessageSquare className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="More call controls"
            aria-expanded={moreControlsOpen}
            aria-controls={moreControlsId}
            title="More controls"
            onClick={() => setMoreControlsOpen((open) => !open)}
            className={cn(
              "flex size-10 items-center justify-center rounded-full border transition-colors",
              moreControlsOpen
                ? "border-[#63dc38]/50 bg-[#63dc38]/15 text-[#a4f28b]"
                : "border-white/15 bg-white/10 text-white hover:bg-white/20"
            )}
          >
            <MoreHorizontal className="size-5" aria-hidden="true" />
          </button>

          <AnimatePresence>
            {moreControlsOpen && (
              <motion.div
                id={moreControlsId}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                className={cn(
                  "absolute left-1/2 grid w-[min(18rem,calc(100vw-1.5rem))] -translate-x-1/2 grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#121512]/95 p-3 shadow-2xl shadow-black/50 backdrop-blur-xl",
                  isFullscreen ? "top-full mt-3" : "bottom-full mb-3"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    toggleParticipantSpeaking(room.id, "self");
                    setMoreControlsOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left text-xs text-white/85 transition-colors hover:bg-white/10"
                >
                  <Mic className="size-4 text-white/65" aria-hidden="true" />
                  Push to talk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode((mode) => (mode === "stage" ? "grid" : "stage"));
                    setMoreControlsOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left text-xs text-white/85 transition-colors hover:bg-white/10"
                >
                  <LayoutGrid className="size-4 text-white/65" aria-hidden="true" />
                  {viewMode === "stage" ? "Participant grid" : "Movie stage"}
                </button>
                <button
                  type="button"
                  aria-pressed={participantsVisible}
                  onClick={() => {
                    setParticipantsVisible((visible) => !visible);
                    setMoreControlsOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left text-xs text-white/85 transition-colors hover:bg-white/10"
                >
                  <Users className="size-4 text-white/65" aria-hidden="true" />
                  {participantsVisible ? "Hide attendees" : "Show attendees"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleDrawerTab("private");
                    setMoreControlsOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left text-xs text-white/85 transition-colors hover:bg-white/10"
                >
                  <Lock className="size-4 text-white/65" aria-hidden="true" />
                  Private chat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleDrawerTab("people");
                    setMoreControlsOpen(false);
                  }}
                  className="col-span-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left text-xs text-white/85 transition-colors hover:bg-white/10"
                >
                  <Sliders className="size-4 text-white/65" aria-hidden="true" />
                  People and playback access
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            ref={tuckControlRef}
            aria-label="Tuck call controls"
            title="Hide controls"
            onClick={tuckControls}
            className="flex size-10 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronDown className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Leave eCinema room"
            title="Leave room"
            onClick={() => router.push("/ecinema")}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e03131] text-white transition-colors hover:bg-[#c92a2a]"
          >
            <PhoneOff className="size-4" aria-hidden="true" />
          </button>
        </div>

      </footer>
      )}
    </div>
  );
}
