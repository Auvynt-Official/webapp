"use client";

import React, { useId, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { EventCategory, EventFormat } from "@/lib/auvynt-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function CreateEventPage() {
  const router = useRouter();
  const { user, createEvent, openAuthModal } = useAuvynt();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [format, setFormat] = useState<EventFormat>("Online");
  const [category, setCategory] = useState<EventCategory>("Special");
  const [dateLabel, setDateLabel] = useState("Sat, Dec 27");
  const [timeLabel, setTimeLabel] = useState("7:00 PM");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("150");
  const [isFree, setIsFree] = useState(true);
  const [price, setPrice] = useState("20");
  const [error, setError] = useState("");

  const titleId = useId();
  const subtitleId = useId();
  const descId = useId();
  const locationId = useId();
  const dateId = useId();
  const timeId = useId();
  const capacityId = useId();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal("signin");
      return;
    }
    if (!title.trim() || !location.trim()) {
      setError("Please provide an event title and location or join link.");
      return;
    }

    const coverByCat: Record<EventCategory, string> = {
      Live: "/images/event-afterglow.jpg",
      Music: "/images/event-afterglow.jpg",
      eCinema: "/images/event-cinema.jpg",
      Special: "/images/event-holiday.jpg",
      Design: "/images/event-holiday.jpg",
      Debates: "/images/event-cinema.jpg",
    };

    const created = createEvent({
      title: title.trim(),
      subtitle:
        subtitle.trim() || "Hosted on Auvynt — discover and join together.",
      description:
        description.trim() ||
        "Join this curated Auvynt experience with instant RSVP confirmation and reminders.",
      category,
      badgeLabel: category === "eCinema" ? "eCinema" : category === "Live" ? "Live" : "Special",
      badgeTone: category === "Live" || category === "Special" ? "green" : "neutral",
      format,
      dateLabel,
      timeLabel,
      isoDate: "2026-12-27",
      location: location.trim(),
      joinUrl: format === "eCinema" ? "/ecinema" : undefined,
      organizer: user.name,
      organizerHandle: user.handle,
      capacity: Math.max(1, Number.parseInt(capacity, 10) || 100),
      isFree,
      priceLabel: isFree ? "Free" : `$${price || "20"}`,
      coverImage: coverByCat[category],
    });

    router.push(`/events/${created.slug}`);
  };

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to Events
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Host an Event</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Publish an online gathering, in-person experience, or Special Moment
            for the Auvynt community.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor={titleId}>Event title *</Label>
              <Input
                id={titleId}
                required
                placeholder="e.g., Winter Design Salon"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError("");
                }}
                className="h-11 rounded-xl shadow-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={subtitleId}>Short summary</Label>
              <Input
                id={subtitleId}
                placeholder="One-line highlight shown on discovery cards"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="h-11 rounded-xl shadow-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={descId}>Full description</Label>
              <Textarea
                id={descId}
                rows={4}
                placeholder="Share schedule details, speakers, or what guests should expect..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl shadow-none"
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Event format</legend>
              <div className="flex flex-wrap gap-2">
                {(["Online", "In-Person", "eCinema", "Hybrid"] as EventFormat[]).map(
                  (fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      aria-pressed={format === fmt}
                      onClick={() => setFormat(fmt)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                        format === fmt
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background hover:bg-muted"
                      }`}
                    >
                      {fmt}
                    </button>
                  )
                )}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Category</legend>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "Live",
                    "eCinema",
                    "Special",
                    "Music",
                    "Debates",
                  ] as EventCategory[]
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={category === cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                      category === cat
                        ? "border-[var(--auvynt-green-ink)] bg-accent text-accent-foreground"
                        : "border-border bg-background hover:bg-muted"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={dateId}>Date</Label>
                <Input
                  id={dateId}
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  className="h-11 rounded-xl shadow-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={timeId}>Start time</Label>
                <Input
                  id={timeId}
                  value={timeLabel}
                  onChange={(e) => setTimeLabel(e.target.value)}
                  className="h-11 rounded-xl shadow-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={locationId}>
                  {format === "In-Person" ? "Venue address *" : "Join destination *"}
                </Label>
                <Input
                  id={locationId}
                  required
                  placeholder={
                    format === "In-Person"
                      ? "e.g., Soho Loft, London"
                      : "e.g., Auvynt Live Stage"
                  }
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (error) setError("");
                  }}
                  className="h-11 rounded-xl shadow-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={capacityId}>Max capacity</Label>
                <Input
                  id={capacityId}
                  inputMode="numeric"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="h-11 rounded-xl shadow-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-[var(--auvynt-surface)] p-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={isFree}
                  onChange={(e) => setIsFree(e.target.checked)}
                  className="size-4 accent-[#399e17]"
                />
                Free registration
              </label>
              {!isFree && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Ticket ($):</span>
                  <Input
                    aria-label="Ticket price in USD"
                    inputMode="numeric"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="h-9 w-24 rounded-lg bg-background shadow-none"
                  />
                </div>
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="h-11 rounded-full bg-foreground px-7 text-sm font-medium text-background shadow-none hover:bg-foreground/90"
            >
              Publish Event
            </Button>
          </form>
        </div>

        {/* Live Preview Card */}
        <aside className="space-y-3">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Live Listing Preview
          </p>
          <div className="rounded-2xl border border-border bg-[var(--auvynt-surface)] p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium">
              <span className="auvynt-status-dot size-1.5 rounded-full bg-[#63dc38]" aria-hidden="true" />
              {category} • {format}
            </span>
            <h2 className="mt-4 text-xl font-bold tracking-tight">
              {title || "Your Event Title"}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {subtitle ||
                "Your one-line event summary will appear here for discovery."}
            </p>
            <div className="mt-5 space-y-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
              <p>
                {dateLabel} • {timeLabel}
              </p>
              <p>{location || "Venue or online join destination"}</p>
              <p className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <CheckCircle2 className="size-3.5 text-[#399e17]" aria-hidden="true" />
                {isFree ? "Free Entry" : `$${price || "20"} Admission`} • Cap{" "}
                {capacity || "100"}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </PageTransition>
  );
}
