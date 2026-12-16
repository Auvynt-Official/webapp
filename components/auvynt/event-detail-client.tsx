"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { Button } from "@/components/ui/button";

export function EventDetailClient({ slug }: { slug: string }) {
  const { events, registeredEventIds, toggleRsvp, user, cancelEvent } =
    useAuvynt();

  const event = events.find((e) => e.slug === slug);

  if (!event) {
    return (
      <div className="auvynt-container py-20 text-center">
        <h1 className="text-2xl font-bold">Event not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing may have been removed or the link is incorrect.
        </p>
        <Button
          render={<Link href="/explore" />}
          className="mt-6 rounded-full bg-foreground text-background"
        >
          Back to Explore
        </Button>
      </div>
    );
  }

  const isRegistered = registeredEventIds.includes(event.id);
  const isOrganizer = user && user.handle === event.organizerHandle;
  const capacityPct = Math.min(
    100,
    Math.round((event.attendingCount / Math.max(1, event.capacity)) * 100)
  );

  return (
    <PageTransition className="auvynt-container py-10 lg:py-16">
      <Link
        href="/explore"
        className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to Explore
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-6">
          <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-[#0d0f0d]">
            <Image
              src={event.coverImage}
              alt={event.title}
              fill
              priority
              sizes="(max-width: 1024px) 95vw, 45vw"
              className="object-cover"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0a0b0a]/85 px-3 py-1 text-xs font-medium text-white">
                <span
                  className={cn(
                    "auvynt-status-dot size-1.5 rounded-full",
                    event.badgeTone === "green" ? "bg-[#63dc38]" : "bg-white/80"
                  )}
                  aria-hidden="true"
                />
                {event.badgeLabel}
              </span>
              {event.status === "cancelled" && (
                <span className="rounded-full bg-destructive px-3 py-1 text-xs font-semibold text-white">
                  Cancelled
                </span>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-border px-3 py-0.5 font-medium text-foreground">
                {event.format}
              </span>
              <span>Hosted by {event.organizer}</span>
              <span>•</span>
              <span>{event.priceLabel}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {event.title}
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              {event.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-[var(--auvynt-surface)] p-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Calendar
                className="mt-0.5 size-4 text-foreground"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Date &amp; Time
                </p>
                <p className="mt-0.5 text-sm font-medium">
                  {event.dateLabel} • {event.timeLabel}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 size-4 text-foreground"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Destination
                </p>
                <p className="mt-0.5 text-sm font-medium">{event.location}</p>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-background p-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Admission
                </p>
                <p className="text-2xl font-bold tracking-tight">
                  {event.priceLabel}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium">
                <Users className="size-3.5" aria-hidden="true" />
                {event.attendingLabel}
              </span>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Capacity</span>
                <span>
                  {event.attendingCount.toLocaleString()} /{" "}
                  {event.capacity.toLocaleString()}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${capacityPct}%` }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[#63dc38]"
                />
              </div>
            </div>

            {event.status === "cancelled" ? (
              <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-xs font-medium text-destructive">
                This event was cancelled by the organizer.
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                <Button
                  type="button"
                  onClick={() => toggleRsvp(event.id)}
                  className={cn(
                    "h-11 w-full rounded-full text-sm font-medium shadow-none",
                    isRegistered
                      ? "border border-[var(--auvynt-green-ink)] bg-accent text-accent-foreground hover:bg-accent/80"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  )}
                >
                  {isRegistered ? (
                    <>
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      Registered — Cancel RSVP
                    </>
                  ) : (
                    "Confirm RSVP"
                  )}
                </Button>

                {isRegistered && event.joinUrl && (
                  <Button
                    variant="outline"
                    render={
                      event.joinUrl.startsWith("/") ? (
                        <Link href={event.joinUrl} />
                      ) : (
                        <a
                          href={event.joinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      )
                    }
                    className="h-11 w-full rounded-full border-border shadow-none"
                  >
                    Open Event Destination
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </Button>
                )}
              </div>
            )}

            {isOrganizer && event.status !== "cancelled" && (
              <div className="mt-6 border-t border-border pt-5">
                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Organizer Controls
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Manage attendee status or cancel this listing.
                </p>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => cancelEvent(event.id)}
                  className="mt-3 h-9 w-full rounded-full shadow-none"
                >
                  Cancel Event
                </Button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </PageTransition>
  );
}
