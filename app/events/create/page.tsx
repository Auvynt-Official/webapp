"use client";

import React, { useId, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { EventCategory } from "@/lib/auvynt-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApiStore } from "@/lib/api/store";

export default function CreateEventPage() {
  const router = useRouter();
  const { user, openAuthModal } = useAuvynt();
  const sessionReady = useApiStore((store) => store.ready);
  const createExperience = useApiStore((store) => store.createExperience);
  const publishExperience = useApiStore((store) => store.publishExperience);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<EventCategory>("EVENT");
  const [dateLabel, setDateLabel] = useState("");
  const [endDate, setEndDate] = useState("");
  const [timeLabel, setTimeLabel] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const titleId = useId();
  const subtitleId = useId();
  const descId = useId();
  const locationId = useId();
  const dateId = useId();
  const timeId = useId();
  const capacityId = useId();

  if (!sessionReady) {
    return (
      <PageTransition className="auvynt-container py-16 lg:py-20">
        <p role="status" className="text-center text-sm text-muted-foreground">Checking your session…</p>
      </PageTransition>
    );
  }

  if (!user) {
    return (
      <PageTransition className="auvynt-container py-16 lg:py-20">
        <div className="mx-auto max-w-lg rounded-3xl border border-border bg-background px-6 py-10 text-center sm:px-10">
          <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-foreground text-background">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Sign in to host an event</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Create an Auvynt account or sign in to publish and manage your experiences.</p>
          <Button onClick={() => openAuthModal("signin")} className="mt-6 rounded-full bg-foreground text-background">
            Sign in to continue <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </PageTransition>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal("signin");
      return;
    }
    if (!title.trim()) {
      setError("Enter an experience title.");
      return;
    }
    if (!dateLabel || !timeLabel || !endDate || !endTime) {
      setError("Choose a start date, start time, end date, and end time.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const slug = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const created = await createExperience({
        title: title.trim(), slug,
        description: description.trim() || subtitle.trim() || title.trim(),
        type: category,
        visibility: "PUBLIC",
        startsAt: new Date(`${dateLabel}T${timeLabel}`).toISOString(),
        endsAt: new Date(`${endDate}T${endTime}`).toISOString(),
        location: location.trim(),
        ...(capacity.trim() ? { capacity: Number(capacity) } : {}),
      });
      await publishExperience(created.id);
      router.push(`/events/${created.slug}`);
      return;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create this experience.");
      return;
    } finally {
      setSubmitting(false);
    }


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
            Create and publish an event, meeting, or debate for the Auvynt community.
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
              <legend className="text-sm font-medium">Experience type</legend>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "EVENT",
                    "MEETING",
                    "DEBATE",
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
                  type="date"
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  className="h-11 rounded-xl shadow-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={timeId}>Start time</Label>
                <Input
                  id={timeId}
                  type="time"
                  value={timeLabel}
                  onChange={(e) => setTimeLabel(e.target.value)}
                  className="h-11 rounded-xl shadow-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`${timeId}-end`}>End time</Label>
                <Input id={`${timeId}-end`} type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="h-11 rounded-xl shadow-none" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`${dateId}-end`}>End date</Label>
                <Input id={`${dateId}-end`} type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-11 rounded-xl shadow-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={locationId}>Location (optional)</Label>
                <Input
                  id={locationId}
                  placeholder="Add a venue or location"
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

            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={submitting}
              className="h-11 rounded-full bg-foreground px-7 text-sm font-medium text-background shadow-none hover:bg-foreground/90"
            >
              {submitting ? "Publishing…" : "Publish Event"}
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
              {category}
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
                {capacity ? `Capacity ${capacity}` : "Capacity not specified"}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </PageTransition>
  );
}
