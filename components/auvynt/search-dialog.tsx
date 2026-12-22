"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { Calendar, Gift, Play, Search } from "lucide-react";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SearchDialog() {
  const { searchOpen, setSearchOpen, events, rooms, gifts } = useAuvynt();
  const [query, setQuery] = useState("");
  const inputId = useId();

  const q = query.trim().toLowerCase();

  const matchedEvents = events.filter(
    (e) =>
      e.status === "published" &&
      (!q ||
        e.title.toLowerCase().includes(q) ||
        (e.organizer?.toLowerCase().includes(q) ?? false) ||
        e.category.toLowerCase().includes(q) ||
        (e.format?.toLowerCase().includes(q) ?? false))
  );

  const matchedRooms = rooms.filter(
    (r) =>
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.hostName.toLowerCase().includes(q)
  );

  const matchedGifts = gifts.filter(
    (g) =>
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.occasion.toLowerCase().includes(q)
  );

  const hasResults =
    matchedEvents.length > 0 ||
    matchedRooms.length > 0 ||
    matchedGifts.length > 0;

  return (
    <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
      <DialogContent className="rounded-2xl border border-border bg-background p-5 shadow-none sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            Search Auvynt
          </DialogTitle>
          <DialogDescription>
            Find public events, organizers, eCinema watch rooms, and digital gifts.
          </DialogDescription>
        </DialogHeader>

        <search>
          <form
            action="/explore"
            method="GET"
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            <Label htmlFor={inputId} className="visually-hidden">
              Search Auvynt experiences
            </Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id={inputId}
                name="q"
                type="search"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Search concerts, watch parties, gifts..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-11 rounded-xl border-border pl-10 shadow-none"
              />
            </div>
          </form>
        </search>

        <div className="max-h-80 space-y-4 overflow-y-auto pt-1">
          {!hasResults ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <p className="text-sm font-medium text-foreground">
                No matching experiences found for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try searching for &ldquo;Concert&rdquo;, &ldquo;eCinema&rdquo;,
                or &ldquo;Holiday&rdquo;.
              </p>
            </div>
          ) : (
            <>
              {matchedEvents.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Events
                  </p>
                  <ul className="space-y-1">
                    {matchedEvents.slice(0, 4).map((ev) => (
                      <li key={ev.id}>
                        <Link
                          href={`/events/${ev.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors hover:bg-muted"
                        >
                          <span className="flex items-center gap-2.5 font-medium">
                            <Calendar
                              className="size-4 text-muted-foreground"
                              aria-hidden="true"
                            />
                            {ev.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {ev.dateLabel}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {matchedRooms.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    eCinema Rooms
                  </p>
                  <ul className="space-y-1">
                    {matchedRooms.slice(0, 2).map((room) => (
                      <li key={room.id}>
                        <Link
                          href={`/ecinema/room/${room.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors hover:bg-muted"
                        >
                          <span className="flex items-center gap-2.5 font-medium">
                            <Play
                              className="size-4 text-[#399e17]"
                              aria-hidden="true"
                            />
                            {room.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {room.hostName}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {matchedGifts.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Digital Gifts
                  </p>
                  <ul className="space-y-1">
                    {matchedGifts.slice(0, 2).map((gift) => (
                      <li key={gift.id}>
                        <Link
                          href="/gifting"
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors hover:bg-muted"
                        >
                          <span className="flex items-center gap-2.5 font-medium">
                            <Gift
                              className="size-4 text-muted-foreground"
                              aria-hidden="true"
                            />
                            {gift.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ${gift.priceUsd}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
