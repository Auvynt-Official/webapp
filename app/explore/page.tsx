"use client";

import React, { Suspense, useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, MapPin, Plus, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FORMAT_FILTERS = ["All", "Online", "In-Person", "eCinema", "Hybrid"] as const;
const CATEGORY_FILTERS = [
  "All",
  "Live",
  "eCinema",
  "Special",
  "Music",
  "Debates",
] as const;
const PRICE_FILTERS = ["All", "Free", "Paid"] as const;

function ExploreContent() {
  const searchParams = useSearchParams();
  const { events, registeredEventIds } = useAuvynt();

  const initialFormat = searchParams.get("format") ?? "All";
  const initialCategory = searchParams.get("category") ?? "All";

  const [query, setQuery] = useState("");
  const [format, setFormat] = useState<string>(initialFormat);
  const [category, setCategory] = useState<string>(initialCategory);
  const [price, setPrice] = useState<string>("All");
  const searchId = useId();

  const publishedEvents = events.filter((ev) => ev.status === "published");
  const q = query.trim().toLowerCase();

  const filtered = publishedEvents.filter((ev) => {
    const matchesQuery =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.subtitle.toLowerCase().includes(q) ||
      ev.organizer.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q);
    const matchesFormat = format === "All" || ev.format === format;
    const matchesCategory = category === "All" || ev.category === category;
    const matchesPrice =
      price === "All" ||
      (price === "Free" && ev.isFree) ||
      (price === "Paid" && !ev.isFree);
    return matchesQuery && matchesFormat && matchesCategory && matchesPrice;
  });

  const resetFilters = () => {
    setQuery("");
    setFormat("All");
    setCategory("All");
    setPrice("All");
  };

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground/85">
            <span className="auvynt-status-dot size-1.5 rounded-full bg-[#63dc38]" aria-hidden="true" />
            Explore &amp; Discovery
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Public Experiences
          </h1>
          <p className="mt-2 max-w-[54ch] text-sm text-muted-foreground sm:text-base">
            Discover concerts, synchronized eCinema nights, Special Moments, and
            live community gatherings.
          </p>
        </div>

        <Button
          render={<Link href="/events/create" />}
          className="h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background shadow-none hover:bg-foreground/85"
        >
          <Plus className="size-4" aria-hidden="true" />
          Host an Event
        </Button>
      </div>

      {/* Search & Filters */}
      <search className="mt-8 space-y-5 rounded-2xl border border-border bg-[var(--auvynt-surface)] p-5">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <Label htmlFor={searchId} className="visually-hidden">
            Search events by keyword, organizer, or venue
          </Label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={searchId}
              type="search"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Search by title, organizer, city, or format..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-11 rounded-full border-border bg-background pl-10 shadow-none"
            />
          </div>
          {(query || format !== "All" || category !== "All" || price !== "All") && (
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="h-11 rounded-full border-border bg-background px-5 text-sm shadow-none"
            >
              Reset Filters
            </Button>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 font-semibold text-foreground/75">
              <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              Format:
            </span>
            {FORMAT_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={format === item}
                onClick={() => setFormat(item)}
                className={cn(
                  "rounded-full border px-3 py-1 font-medium transition-colors",
                  format === item
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground/80 hover:bg-muted"
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-semibold text-foreground/75">
              Category:
            </span>
            {CATEGORY_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={cn(
                  "rounded-full border px-3 py-1 font-medium transition-colors",
                  category === item
                    ? "border-[var(--auvynt-green-ink)] bg-accent text-accent-foreground"
                    : "border-border bg-background text-foreground/80 hover:bg-muted"
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-semibold text-foreground/75">
              Access:
            </span>
            {PRICE_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={price === item}
                onClick={() => setPrice(item)}
                className={cn(
                  "rounded-full border px-3 py-1 font-medium transition-colors",
                  price === item
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground/80 hover:bg-muted"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </search>

      {/* Results Grid */}
      <div className="mt-8">
        <p className="mb-4 text-xs font-medium text-muted-foreground">
          Showing {filtered.length}{" "}
          {filtered.length === 1 ? "experience" : "experiences"}
        </p>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background p-12 text-center">
            <h2 className="text-lg font-semibold text-foreground">
              No experiences match your filters
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Adjust your search keyword or clear active filters to view all
              public listings.
            </p>
            <Button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-full bg-foreground px-6 text-background shadow-none"
            >
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((ev) => {
                const isRsvped = registeredEventIds.includes(ev.id);
                return (
                  <motion.article
                    key={ev.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -2 }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-colors hover:border-foreground/30"
                  >
                  <Link
                    href={`/events/${ev.slug}`}
                    className="relative aspect-video w-full overflow-hidden bg-[#0d0f0d]"
                  >
                    <Image
                      src={ev.coverImage}
                      alt={ev.title}
                      fill
                      sizes="(max-width: 768px) 95vw, (max-width: 1200px) 45vw, 24vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0a0b0a]/85 px-2.5 py-0.5 text-[11px] font-medium text-white">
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
                      <span className="rounded-full border border-white/20 bg-[#0a0b0a]/85 px-2.5 py-0.5 text-[11px] font-medium text-white">
                        {ev.priceLabel}
                      </span>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>{ev.format}</span>
                        <span>{ev.attendingLabel}</span>
                      </div>
                      <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
                        <Link
                          href={`/events/${ev.slug}`}
                          className="hover:underline"
                        >
                          {ev.title}
                        </Link>
                      </h2>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {ev.subtitle}
                      </p>
                    </div>

                    <div className="space-y-3 border-t border-border pt-3.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {ev.dateLabel} • {ev.timeLabel}
                        </span>
                      </p>
                      <p className="flex items-center gap-2 truncate">
                        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{ev.location}</span>
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-medium text-foreground">
                          {ev.organizer}
                        </span>
                        <Link
                          href={`/events/${ev.slug}`}
                          className={cn(
                            "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                            isRsvped
                              ? "border-[var(--auvynt-green-ink)] bg-accent text-accent-foreground"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          )}
                        >
                          {isRsvped ? "Registered" : "View Details"}
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </PageTransition>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="auvynt-container py-16 text-sm text-muted-foreground">
          Loading experiences...
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
