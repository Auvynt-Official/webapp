"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Eye,
  Gamepad2,
  Gift,
  Maximize2,
  MessageSquare,
  Mic,
  Monitor,
  Mouse,
  Pause,
  Play,
  Rocket,
  Send,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PILLARS = [
  {
    title: "Events",
    description: "Discover and join amazing events",
    href: "/events",
    icon: Calendar,
  },
  {
    title: "eCinema",
    description: "Host watch parties like never before",
    href: "/ecinema",
    icon: Play,
  },
  {
    title: "Gifting",
    description: "Send gifts for any occasion",
    href: "/gifting",
    icon: Gift,
  },
  {
    title: "Special Moments",
    description: "Celebrate meetings, debates and more",
    href: "/explore?category=Special",
    icon: Rocket,
  },
  {
    title: "And More",
    description: "A world of experiences awaits",
    href: "/explore",
    icon: Zap,
  },
];

const ECINEMA_MODES = [
  {
    id: "watch",
    label: "Watch Together",
    icon: Play,
    status: "Playback synced • 00:30:40",
  },
  {
    id: "chat",
    label: "Chat in Real Time",
    icon: MessageSquare,
    status: "Room chat active • 4 participants",
  },
  {
    id: "host",
    label: "Host from Your Device",
    icon: Monitor,
    status: "Authorized local presentation ready",
  },
] as const;

export function LandingPageClient() {
  const { events, openAuthModal } = useAuvynt();
  const [introOpen, setIntroOpen] = useState(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const sculptureRef = useRef<HTMLDivElement>(null);

  // Featured Carousel State (native scroll-snap + accessible status announcements)
  const featuredEvents = events.filter((e) => e.status === "published");
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const prevSettledRef = useRef(0);
  const pendingTargetRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  // eCinema Interactive Tablet Preview State
  const [activeCinemaMode, setActiveCinemaMode] =
    useState<(typeof ECINEMA_MODES)[number]["id"]>("watch");
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [previewChat, setPreviewChat] = useState([
    { id: "c1", user: "ST", text: "This is insane! 🔥" },
    { id: "c2", user: "DB", text: "W movie!" },
    { id: "c3", user: "ER", text: "Goated fr" },
    { id: "c4", user: "JV", text: "Let's gooo!" },
  ]);
  const [chatDraft, setChatDraft] = useState("");
  const chatInputId = useId();

  // GSAP hero entrance & tactile pointer response (respects prefers-reduced-motion)
  useEffect(() => {
    const heroEl = heroSectionRef.current;
    const sculptureEl = sculptureRef.current;
    if (!heroEl || !sculptureEl) return;

    const mm = gsap.matchMedia();
    let cleanupPointer: (() => void) | undefined;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const revealEls = heroEl.querySelectorAll("[data-hero-reveal]");
      gsap.from(revealEls, {
        y: 14,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.from(sculptureEl, {
        scale: 0.96,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      if (window.matchMedia("(hover: hover)").matches) {
        const xTo = gsap.quickTo(sculptureEl, "x", {
          duration: 0.5,
          ease: "power3.out",
        });
        const yTo = gsap.quickTo(sculptureEl, "y", {
          duration: 0.5,
          ease: "power3.out",
        });

        const handlePointerMove = (e: PointerEvent) => {
          const rect = heroEl.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width - 0.5;
          const relY = (e.clientY - rect.top) / rect.height - 0.5;
          xTo(relX * 14);
          yTo(relY * 10);
        };

        const handlePointerLeave = () => {
          xTo(0);
          yTo(0);
        };

        heroEl.addEventListener("pointermove", handlePointerMove);
        heroEl.addEventListener("pointerleave", handlePointerLeave);
        cleanupPointer = () => {
          heroEl.removeEventListener("pointermove", handlePointerMove);
          heroEl.removeEventListener("pointerleave", handlePointerLeave);
        };
      }
    });

    return () => {
      cleanupPointer?.();
      mm.revert();
    };
  }, []);

  // Diffusing aurora ink blooms follow pointer movement across the page.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      zIndex: "30",
      pointerEvents: "none",
    });
    document.body.appendChild(canvas);

    const themeMeta = document.querySelector('meta[name="color-scheme"]');
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    const updateBlendMode = () => {
      const preference = themeMeta?.getAttribute("content");
      const isDark = preference === "dark"
        ? true
        : preference === "light"
          ? false
          : systemTheme.matches;
      canvas.style.mixBlendMode = isDark ? "screen" : "multiply";
      canvas.style.opacity = isDark ? "0.58" : "0.52";
    };
    updateBlendMode();
    const themeObserver = themeMeta
      ? new MutationObserver(updateBlendMode)
      : null;
    if (themeMeta) {
      themeObserver?.observe(themeMeta, {
        attributes: true,
        attributeFilter: ["content"],
      });
    }
    systemTheme.addEventListener("change", updateBlendMode);

    const context = canvas.getContext("2d");
    if (!context) {
      canvas.remove();
      return;
    }

    type InkBloom = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      life: number;
      hue: number;
    };

    const blooms: InkBloom[] = [];
    const hues = [112, 154, 180, 264];
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastPoint: { x: number; y: number } | null = null;
    let distanceSinceBloom = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (let i = blooms.length - 1; i >= 0; i -= 1) {
        const bloom = blooms[i];
        bloom.x += bloom.vx;
        bloom.y += bloom.vy;
        bloom.vx = bloom.vx * 0.98 + Math.sin(bloom.y * 0.012) * 0.012;
        bloom.vy = bloom.vy * 0.98 + Math.cos(bloom.x * 0.012) * 0.012;
        bloom.life -= 0.008;
        if (bloom.life <= 0) {
          blooms.splice(i, 1);
          continue;
        }

        const radius = bloom.radius * (0.75 + (1 - bloom.life) * 0.6);
        const gradient = context.createRadialGradient(
          bloom.x,
          bloom.y,
          0,
          bloom.x,
          bloom.y,
          radius
        );
        gradient.addColorStop(
          0,
          `hsla(${bloom.hue}, 100%, 62%, ${bloom.life * 0.19})`
        );
        gradient.addColorStop(
          0.38,
          `hsla(${bloom.hue}, 100%, 56%, ${bloom.life * 0.09})`
        );
        gradient.addColorStop(1, `hsla(${bloom.hue}, 100%, 50%, 0)`);
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(bloom.x, bloom.y, radius, 0, Math.PI * 2);
        context.fill();
      }

      if (blooms.length > 0) {
        frame = window.requestAnimationFrame(draw);
      } else {
        frame = 0;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const point = { x: event.clientX, y: event.clientY };
      if (lastPoint) {
        const distance = Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y);
        const count = Math.min(8, Math.floor((distanceSinceBloom + distance) / 24));
        for (let i = 1; i <= count; i += 1) {
          const distanceAlong = 24 - distanceSinceBloom + (i - 1) * 24;
          const progress = Math.min(distanceAlong / distance, 1);
          blooms.push({
            x: lastPoint.x + (point.x - lastPoint.x) * progress,
            y: lastPoint.y + (point.y - lastPoint.y) * progress,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            radius: 64 + Math.random() * 74,
            life: 0.82 + Math.random() * 0.18,
            hue: hues[Math.floor(Math.random() * hues.length)],
          });
        }
        distanceSinceBloom = (distanceSinceBloom + distance) % 24;
      }
      lastPoint = point;
      if (blooms.length > 42) blooms.splice(0, blooms.length - 42);
      if (!frame && blooms.length > 0) frame = window.requestAnimationFrame(draw);
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.relatedTarget === null) lastPoint = null;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("pointerout", handlePointerLeave);

    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("pointerout", handlePointerLeave);
      themeObserver?.disconnect();
      systemTheme.removeEventListener("change", updateBlendMode);
      if (frame) window.cancelAnimationFrame(frame);
      canvas.remove();
    };
  }, []);

  const getNearestSlideIndex = () => {
    const track = trackRef.current;
    if (!track) return 0;
    const children = Array.from(track.children) as HTMLElement[];
    if (children.length === 0) return 0;
    const trackLeft = track.scrollLeft;
    let bestIdx = 0;
    let bestDist = Infinity;
    children.forEach((child, idx) => {
      const dist = Math.abs(child.offsetLeft - trackLeft);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  };

  const scrollToSlide = (targetIdx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const children = Array.from(track.children) as HTMLElement[];
    if (children.length === 0) return;
    const wrappedIdx =
      ((targetIdx % children.length) + children.length) % children.length;
    pendingTargetRef.current = wrappedIdx;
    setActiveIndex(wrappedIdx);
    const targetChild = children[wrappedIdx];
    track.scrollTo({ left: targetChild.offsetLeft });
    setAnnouncement(`Slide ${wrappedIdx + 1} of ${children.length}`);
    prevSettledRef.current = wrappedIdx;
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    const handleScroll = () => {
      if (pendingTargetRef.current === null && rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          const nearest = getNearestSlideIndex();
          setActiveIndex((prev) => (prev === nearest ? prev : nearest));
        });
      }

      if (!("onscrollend" in window)) {
        if (settleTimer) clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
          pendingTargetRef.current = null;
          const settled = getNearestSlideIndex();
          setActiveIndex(settled);
          if (settled !== prevSettledRef.current) {
            prevSettledRef.current = settled;
            setAnnouncement(
              `Slide ${settled + 1} of ${featuredEvents.length}`
            );
          }
        }, 120);
      }
    };

    const handleScrollEnd = () => {
      pendingTargetRef.current = null;
      const settled = getNearestSlideIndex();
      setActiveIndex(settled);
      if (settled !== prevSettledRef.current) {
        prevSettledRef.current = settled;
        setAnnouncement(`Slide ${settled + 1} of ${featuredEvents.length}`);
      }
    };

    track.addEventListener("scroll", handleScroll, { passive: true });
    track.addEventListener("scrollend", handleScrollEnd);
    return () => {
      track.removeEventListener("scroll", handleScroll);
      track.removeEventListener("scrollend", handleScrollEnd);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (settleTimer) clearTimeout(settleTimer);
    };
  }, [featuredEvents.length]);

  const handleSendPreviewChat = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = chatDraft.trim();
    if (!clean) return;
    setPreviewChat((prev) => [
      ...prev.slice(-4),
      { id: `c-${Date.now()}`, user: "YOU", text: clean },
    ]);
    setChatDraft("");
  };

  return (
    <>
      {/* 1. HERO SECTION */}
      <section
        ref={heroSectionRef}
        className="relative overflow-hidden bg-background pt-8 pb-6 lg:pt-14 lg:pb-10"
      >
        <div className="auvynt-container">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
            {/* Left Copy & Actions */}
            <div className="flex flex-col items-start gap-6">
              <div
                data-hero-reveal
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground/85"
              >
                <span
                  className="auvynt-status-dot size-2 rounded-full bg-[var(--auvynt-green)]"
                  aria-hidden="true"
                />
                <span>A new way to experience more</span>
              </div>

              <h1
                data-hero-reveal
                className="text-[clamp(2.75rem,1.8rem+3.4vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-foreground"
              >
                Discover.
                <br />
                Connect.
                <br />
                <span className="text-[var(--auvynt-green-ink)]">
                  Experience.
                </span>
              </h1>

              <p
                data-hero-reveal
                className="max-w-[44ch] text-base leading-relaxed text-muted-foreground sm:text-[17px]"
              >
                From unforgettable events to immersive watch parties, gifting
                and more — Auvynt brings the best of your world, all in one
                place.
              </p>

              <div
                data-hero-reveal
                className="flex flex-wrap items-center gap-4 pt-1"
              >
                <Button
                  type="button"
                  onClick={() => openAuthModal("signup")}
                  className="h-11 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-none hover:bg-primary/90"
                >
                  Get Started Free
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>

                <button
                  type="button"
                  onClick={() => setIntroOpen(true)}
                  className="inline-flex h-11 items-center gap-2.5 rounded-full px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <span className="flex size-8 items-center justify-center rounded-full border border-border bg-background">
                    <Play
                      className="ml-0.5 size-3.5 fill-foreground text-foreground"
                      aria-hidden="true"
                    />
                  </span>
                  <span>Watch Intro</span>
                </button>
              </div>
            </div>

            {/* Right 3D Ribbon Artwork */}
            <div className="relative flex items-center justify-center lg:justify-end">
              <div
                ref={sculptureRef}
                className="w-full max-w-[560px] will-change-transform"
              >
                <Image
                  src="/images/neon%20green%20logo.png"
                  alt="Intertwined black and neon green ribbon emblem"
                  width={1774}
                  height={887}
                  preload
                  fetchPriority="high"
                  className="h-auto w-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Scroll to explore cue */}
          <div className="mt-8 flex justify-center lg:mt-10">
            <a
              href="#pillars"
              className="inline-flex flex-col items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <Mouse className="size-4" aria-hidden="true" />
              <span>Scroll to explore</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. FIVE EXPERIENCE PILLARS */}
      <section
        id="pillars"
        aria-label="Core Auvynt experiences"
        className="border-t border-border/70 bg-background py-10 lg:py-12"
      >
        <div className="auvynt-container">
          <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.li
                  key={pillar.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    href={pillar.href}
                    className="group flex flex-col items-center rounded-2xl border border-transparent px-3 py-4 text-center transition-colors hover:border-border hover:bg-[var(--auvynt-surface)]"
                  >
                    <span className="mb-3 flex size-10 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:border-foreground/30">
                      <Icon
                        className="size-5"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-sm font-semibold tracking-tight text-foreground">
                      {pillar.title}
                    </span>
                    <span className="mt-1 max-w-[20ch] text-xs leading-snug text-muted-foreground">
                      {pillar.description}
                    </span>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 3. FEATURED EVENTS CAROUSEL */}
      <section
        aria-labelledby="featured-events-heading"
        className="border-t border-border/60 bg-background py-16 lg:py-24"
      >
        <div className="auvynt-container">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.34fr_1fr] lg:gap-12"
          >
            {/* Left Intro Column */}
            <div className="flex flex-col items-start gap-4 lg:pt-2">
              <h2
                id="featured-events-heading"
                className="text-[clamp(1.85rem,1.4rem+1.5vw,2.65rem)] font-bold leading-[1.08] tracking-[-0.03em] text-foreground"
              >
                Featured
                <br />
                Events
              </h2>
              <p className="max-w-[28ch] text-sm leading-relaxed text-muted-foreground">
                From global stages to intimate gatherings — find events that
                inspire you.
              </p>
              <Button
                variant="outline"
                render={<Link href="/explore" />}
                className="mt-2 h-10 rounded-full border-border bg-background px-5 text-sm font-medium text-foreground shadow-none hover:bg-muted"
              >
                Explore Events
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>

            {/* Right Carousel Region */}
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="Featured Events"
              className="min-w-0"
            >
              <div
                ref={trackRef}
                tabIndex={0}
                role="group"
                aria-label="Event cards"
                className="auvynt-carousel-track"
              >
                {featuredEvents.map((ev, idx) => (
                  <article
                    key={ev.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${idx + 1} of ${featuredEvents.length}: ${ev.title}`}
                    className="group relative aspect-[4/3.65] flex-[0_0_84%] shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-[#0d0f0d] text-white sm:flex-[0_0_48%] xl:flex-[0_0_calc((100%-2.5rem)/3)]"
                  >
                    <Link
                      href={`/events/${ev.slug}`}
                      className="relative flex h-full w-full flex-col justify-end p-4"
                    >
                      <Image
                        src={ev.coverImage}
                        alt={ev.title}
                        fill
                        sizes="(max-width: 640px) 84vw, (max-width: 1280px) 36vw, 22vw"
                        loading="lazy"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      {/* Functional bottom contrast scrim for readable text */}
                      <div
                        className="pointer-events-none absolute inset-0 bg-[#0a0b0a]/35"
                        aria-hidden="true"
                      />
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[#0a0b0a]/75 [mask-image:linear-gradient(to_top,black_55%,transparent)]"
                        aria-hidden="true"
                      />

                      <div className="relative z-10 flex flex-col items-start gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0a0b0a]/80 px-2.5 py-0.5 text-[11px] font-medium text-white">
                          <span
                            className={cn(
                              "auvynt-status-dot size-1.5 rounded-full",
                              ev.badgeTone === "green"
                                ? "bg-[#63dc38]"
                                : "bg-white/80"
                            )}
                            aria-hidden="true"
                          />
                          {ev.badgeLabel}
                        </span>

                        <h3 className="text-base font-semibold leading-snug tracking-tight text-white">
                          {ev.title}
                        </h3>

                        <p className="flex items-center gap-1.5 text-xs text-white/80">
                          <Calendar
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            {ev.dateLabel} • {ev.timeLabel}
                          </span>
                        </p>

                        <div className="mt-0.5 flex items-center gap-2">
                          <span
                            className="flex -space-x-1.5"
                            aria-hidden="true"
                          >
                            {["A", "M", "K"].map((letter, aIdx) => (
                              <span
                                key={aIdx}
                                className="inline-flex size-5 items-center justify-center rounded-full border border-[#0a0b0a] bg-white/20 text-[9px] font-semibold text-white"
                              >
                                {letter}
                              </span>
                            ))}
                          </span>
                          <span className="text-[11px] font-medium text-white/80">
                            {ev.attendingLabel}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>

              <p className="visually-hidden" role="status" aria-live="polite">
                {announcement}
              </p>

              {/* Carousel Markers & Prev/Next Controls */}
              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="w-20" aria-hidden="true" />

                <nav
                  aria-label="Choose a featured event slide"
                  className="flex items-center gap-1.5"
                >
                  {featuredEvents.map((ev, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        aria-label={`Go to slide ${idx + 1}: ${ev.title}`}
                        aria-current={active ? "true" : undefined}
                        onClick={() => scrollToSlide(idx)}
                        className="flex min-h-6 min-w-6 items-center justify-center rounded-full p-1"
                      >
                        <span
                          className={cn(
                            "block h-1.5 rounded-full transition-all",
                            active
                              ? "w-5 bg-[var(--auvynt-green-ink)] ring-1 ring-[var(--auvynt-green-ink)]/40"
                              : "w-1.5 bg-foreground/25 hover:bg-foreground/45"
                          )}
                        />
                      </button>
                    );
                  })}
                </nav>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Previous featured event"
                    onClick={() => scrollToSlide(activeIndex - 1)}
                    className="size-9 touch-manipulation rounded-full border-border bg-background text-foreground shadow-none hover:bg-muted"
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Next featured event"
                    onClick={() => scrollToSlide(activeIndex + 1)}
                    className="size-9 touch-manipulation rounded-full border-border bg-background text-foreground shadow-none hover:bg-muted"
                  >
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. eCINEMA SHOWCASE SECTION */}
      <section
        aria-labelledby="ecinema-heading"
        className="border-y border-border/70 bg-[var(--auvynt-surface)] py-16 lg:py-24"
      >
        <div className="auvynt-container">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.22fr_0.78fr] lg:gap-14"
          >
            {/* Left Tablet Device Showcase */}
            <div className="relative flex flex-col gap-3 sm:pl-14">
              {/* Left Feature Pill Overlay Controls */}
              <div className="z-20 flex flex-wrap gap-2 sm:absolute sm:top-1/2 sm:left-0 sm:-translate-y-1/2 sm:flex-col">
                {ECINEMA_MODES.map((mode) => {
                  const Icon = mode.icon;
                  const active = activeCinemaMode === mode.id;
                  return (
                    <motion.button
                      key={mode.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      aria-pressed={active}
                      onClick={() => setActiveCinemaMode(mode.id)}
                      className={cn(
                        "inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
                        active
                          ? "border-[#63dc38] bg-[#0a0b0a] text-white"
                          : "border-white/15 bg-[#161816] text-white/85 hover:bg-[#0a0b0a]"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-6 items-center justify-center rounded-full border",
                          active
                            ? "border-[#63dc38] bg-[#63dc38]/20 text-[#63dc38]"
                            : "border-white/20 text-white"
                        )}
                      >
                        <Icon className="size-3" aria-hidden="true" />
                      </span>
                      <span>{mode.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Flat Matte Hardware Tablet Frame (no drop shadows) */}
              <div className="overflow-hidden rounded-[22px] border-[7px] border-[#191c19] bg-[#0a0b0a] text-white">
                <div className="grid grid-cols-1 md:grid-cols-[1.55fr_0.95fr]">
                  {/* Video Screen Area */}
                  <div className="relative aspect-video bg-[#0d0f0d] md:aspect-auto md:min-h-[300px]">
                    <Image
                      src="/images/ecinema-scene.jpg"
                      alt="eCinema watch party screening scene"
                      fill
                      sizes="(max-width: 1024px) 90vw, 40vw"
                      loading="lazy"
                      className="object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-[#0a0b0a]/20"
                      aria-hidden="true"
                    />

                    {/* Top Status Strip */}
                    <div className="relative z-10 flex items-center justify-between p-3">
                      <span className="rounded-full bg-[#0a0b0a]/75 px-2.5 py-1 text-[10px] font-medium text-white/90">
                        {
                          ECINEMA_MODES.find((m) => m.id === activeCinemaMode)
                            ?.status
                        }
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0a0b0a]/75 px-2.5 py-1 text-[11px] font-medium text-white">
                          <Eye className="size-3" aria-hidden="true" />
                          24.8K
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e03131] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white uppercase">
                          <span
                            className="size-1.5 rounded-full bg-white"
                            aria-hidden="true"
                          />
                          LIVE
                        </span>
                      </div>
                    </div>

                    {/* Bottom Control Dock */}
                    <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-2 bg-[#0a0b0a]/80 px-3 py-2.5">
                      <button
                        type="button"
                        aria-label={
                          previewPlaying ? "Pause playback" : "Resume playback"
                        }
                        onClick={() => setPreviewPlaying((p) => !p)}
                        className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
                      >
                        {previewPlaying ? (
                          <Pause className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                      {[
                        { icon: Mic, label: "Microphone (later phase)" },
                        { icon: Video, label: "Camera (later phase)" },
                        { icon: Monitor, label: "Share device screen" },
                        { icon: Gamepad2, label: "Party controls" },
                        { icon: Maximize2, label: "Fullscreen preview" },
                      ].map((ctrl) => {
                        const CtrlIcon = ctrl.icon;
                        return (
                          <button
                            key={ctrl.label}
                            type="button"
                            aria-label={ctrl.label}
                            onClick={() => setActiveCinemaMode("host")}
                            className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/85 hover:bg-white/20 hover:text-white"
                          >
                            <CtrlIcon className="size-3.5" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live Room Chat Panel */}
                  <div className="flex flex-col justify-between border-t border-white/10 bg-[#121412] p-3.5 md:border-t-0 md:border-l">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[11px] font-medium text-white/70">
                        <span>Room Chat</span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3" aria-hidden="true" />
                          Synced
                        </span>
                      </div>
                      <ul className="space-y-2">
                        <AnimatePresence initial={false}>
                          {previewChat.map((msg) => (
                            <motion.li
                              key={msg.id}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="flex items-center gap-2 text-xs"
                            >
                              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px] font-semibold text-white">
                                {msg.user}
                              </span>
                              <span className="rounded-lg bg-white/8 px-2.5 py-1.5 text-white/90">
                                {msg.text}
                              </span>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    </div>

                    <form
                      onSubmit={handleSendPreviewChat}
                      className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-2.5"
                    >
                      <label htmlFor={chatInputId} className="visually-hidden">
                        Send a preview chat message
                      </label>
                      <input
                        id={chatInputId}
                        type="text"
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.nativeEvent.isComposing) return;
                        }}
                        placeholder="Send message..."
                        className="h-8 min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-3 text-xs text-white placeholder:text-white/45 focus:border-[#63dc38]"
                      />
                      <button
                        type="submit"
                        aria-label="Send message"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-[#63dc38] hover:text-[#0a0b0a]"
                      >
                        <Send className="size-3.5" aria-hidden="true" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Editorial Copy */}
            <div className="flex flex-col items-start gap-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1 text-xs font-medium text-foreground">
                <span
                  className="auvynt-status-dot size-2 rounded-full bg-[var(--auvynt-green)]"
                  aria-hidden="true"
                />
                <span>eCinema</span>
              </div>

              <h2
                id="ecinema-heading"
                className="text-[clamp(2rem,1.45rem+1.8vw,3rem)] font-bold leading-[1.06] tracking-[-0.035em] text-foreground"
              >
                Watch. Chat. Share.
                <br />
                <span className="text-[var(--auvynt-green-ink)]">
                  Together.
                </span>
              </h2>

              <p className="max-w-[40ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                Host online watch parties and live co-op games with friends,
                enjoy voice, video, public &amp; private chat, and delegate
                playback controls anytime.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  render={<Link href="/ecinema" />}
                  className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-none hover:bg-primary/90"
                >
                  Enter eCinema Room
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  render={<Link href="/account#ecinema-audio" />}
                  className="h-10 rounded-full border-border bg-background px-5 text-sm font-medium text-foreground shadow-none hover:bg-muted"
                >
                  Audio Settings
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. CLOSING CTA SECTION */}
      <section
        aria-labelledby="closing-cta-heading"
        className="relative overflow-hidden bg-background py-20 lg:py-28"
      >
        {/* Minimal crisp vector ribbon line accents matching reference */}
        <svg
          viewBox="0 0 240 240"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-10 hidden size-56 lg:block"
        >
          <path
            d="M-20 20C48 56 118 128 164 236"
            stroke="#63dc38"
            strokeWidth="1.5"
          />
          <path
            d="M-10 78C56 108 112 162 132 238"
            stroke="#63dc38"
            strokeWidth="1"
            opacity="0.65"
          />
        </svg>

        <svg
          viewBox="0 0 280 260"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-8 hidden size-64 lg:block"
        >
          <path
            d="M276 24C198 42 132 118 148 256"
            stroke="currentColor"
            className="text-foreground"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M276 24C194 46 128 122 142 256"
            stroke="#63dc38"
            strokeWidth="2"
          />
        </svg>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="auvynt-container relative z-10 flex flex-col items-center text-center"
        >
          <h2
            id="closing-cta-heading"
            className="text-[clamp(1.85rem,1.35rem+1.8vw,2.85rem)] font-bold leading-[1.12] tracking-[-0.03em] text-foreground"
          >
            More Than Just Events.
            <br />
            <span className="text-[var(--auvynt-green-ink)]">
              A World of Possibilities.
            </span>
          </h2>

          <p className="mt-3 max-w-[52ch] text-sm text-muted-foreground sm:text-base">
            Events. Entertainment. Gifting. And so much more — all on Auvynt.
          </p>

          <Button
            type="button"
            onClick={() => openAuthModal("signup")}
            className="mt-7 h-11 rounded-full bg-[#63dc38] px-7 text-sm font-semibold text-[#0a0b0a] shadow-none hover:bg-[#57ce2d]"
          >
            Get Started Free
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </motion.div>
      </section>

      {/* Watch Intro Modal */}
      <Dialog open={introOpen} onOpenChange={setIntroOpen}>
        <DialogContent className="rounded-2xl border border-border bg-background p-6 shadow-none sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Welcome to Auvynt
            </DialogTitle>
            <DialogDescription>
              Discover, Connect, and Experience events, synchronized eCinema
              rooms, and digital gifting in one focused destination.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="overflow-hidden rounded-xl border border-border bg-[#0a0b0a]">
              <Image
                src="/images/ecinema-scene.jpg"
                alt="Auvynt platform preview"
                width={800}
                height={450}
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="rounded-xl border border-border p-3">
                <p className="font-semibold text-foreground">Events</p>
                <p className="mt-0.5 text-muted-foreground">
                  Online &amp; in-person RSVPs
                </p>
              </div>
              <div className="rounded-xl border border-border p-3">
                <p className="font-semibold text-foreground">eCinema</p>
                <p className="mt-0.5 text-muted-foreground">
                  Synced watch rooms
                </p>
              </div>
              <div className="rounded-xl border border-border p-3">
                <p className="font-semibold text-foreground">Gifting</p>
                <p className="mt-0.5 text-muted-foreground">
                  Curated digital keepsakes
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIntroOpen(false)}
                className="rounded-full"
              >
                Close
              </Button>
              <Button
                render={
                  <Link href="/explore" onClick={() => setIntroOpen(false)} />
                }
                className="rounded-full bg-primary text-primary-foreground"
              >
                Explore Experiences
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
