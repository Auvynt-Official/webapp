"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, CheckCircle2, MapPin, Plus, Users } from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function EventsPage() {
  const { user, events, registeredEventIds, cancelEvent } = useAuvynt();
  const [tab, setTab] = useState("all");

  const publicEvents = events.filter((ev) => ev.status === "published");
  const myRegistrations = events.filter((ev) =>
    registeredEventIds.includes(ev.id)
  );
  const myHosted = events.filter(
    (ev) => user && ev.organizerHandle === user.handle
  );

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
            <span className="auvynt-status-dot size-1.5 rounded-full bg-[#63dc38]" aria-hidden="true" />
            Events Module
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Events &amp; Registrations
          </h1>
          <p className="mt-2 max-w-[54ch] text-sm text-muted-foreground sm:text-base">
            Browse upcoming online and in-person events, manage your RSVPs, or
            publish your own gathering.
          </p>
        </div>

        <Button
          render={<Link href="/events/create" />}
          className="h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background shadow-none hover:bg-foreground/85"
        >
          <Plus className="size-4" aria-hidden="true" />
          Create Event
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-8">
        <TabsList className="h-10 rounded-full border border-border bg-[var(--auvynt-surface)] p-1">
          <TabsTrigger value="all" className="rounded-full px-4 text-xs">
            Upcoming ({publicEvents.length})
          </TabsTrigger>
          <TabsTrigger value="rsvps" className="rounded-full px-4 text-xs">
            My RSVPs ({myRegistrations.length})
          </TabsTrigger>
          <TabsTrigger value="organizer" className="rounded-full px-4 text-xs">
            Organizer Studio ({myHosted.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publicEvents.map((ev) => {
              const registered = registeredEventIds.includes(ev.id);
              return (
                <article
                  key={ev.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background"
                >
                  <Link
                    href={`/events/${ev.slug}`}
                    className="relative aspect-video w-full overflow-hidden bg-[#0d0f0d]"
                  >
                    <Image
                      src={ev.coverImage}
                      alt={ev.title}
                      fill
                      sizes="(max-width: 768px) 95vw, 30vw"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {ev.format}
                        </span>
                        <span>{ev.priceLabel}</span>
                      </div>
                      <h2 className="mt-1.5 text-lg font-semibold tracking-tight">
                        <Link
                          href={`/events/${ev.slug}`}
                          className="hover:underline"
                        >
                          {ev.title}
                        </Link>
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {ev.subtitle}
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <Calendar className="size-3.5" aria-hidden="true" />
                        {ev.dateLabel} • {ev.timeLabel}
                      </p>
                      <p className="flex items-center gap-2 truncate">
                        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{ev.location}</span>
                      </p>
                      <div className="flex items-center justify-between pt-2">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="size-3.5" aria-hidden="true" />
                          {ev.attendingLabel}
                        </span>
                        <Button
                          variant={registered ? "secondary" : "outline"}
                          size="sm"
                          render={<Link href={`/events/${ev.slug}`} />}
                          className={cn(
                            "rounded-full shadow-none",
                            registered &&
                              "border border-[var(--auvynt-green-ink)]/40 bg-accent text-accent-foreground"
                          )}
                        >
                          {registered ? "Registered" : "RSVP"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="rsvps" className="mt-6">
          {myRegistrations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center">
              <p className="text-base font-medium">No active RSVPs yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore public events and confirm your spot in one click.
              </p>
              <Button
                render={<Link href="/explore" />}
                className="mt-5 rounded-full bg-foreground text-background"
              >
                Browse Events
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {myRegistrations.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className="size-4 text-[#399e17]"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-[#399e17]">
                        Confirmed Registration
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold">
                      <Link
                        href={`/events/${ev.slug}`}
                        className="hover:underline"
                      >
                        {ev.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {ev.dateLabel} • {ev.timeLabel} — {ev.location}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    render={<Link href={`/events/${ev.slug}`} />}
                    className="rounded-full shadow-none"
                  >
                    Manage Pass
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="organizer" className="mt-6">
          {myHosted.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center">
              <p className="text-base font-medium">
                You haven&apos;t published an event yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Launch an online, eCinema, or in-person gathering and track
                registrations here.
              </p>
              <Button
                render={<Link href="/events/create" />}
                className="mt-5 rounded-full bg-foreground text-background"
              >
                Create Your First Event
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {myHosted.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <span className="inline-block rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium uppercase">
                      {ev.status}
                    </span>
                    <h2 className="text-lg font-semibold">{ev.title}</h2>
                    <p className="text-xs text-muted-foreground">
                      {ev.attendingCount} / {ev.capacity} registered •{" "}
                      {ev.dateLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      render={<Link href={`/events/${ev.slug}`} />}
                      className="rounded-full shadow-none"
                    >
                      View Page
                    </Button>
                    {ev.status !== "cancelled" && (
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => cancelEvent(ev.id)}
                        className="rounded-full shadow-none"
                      >
                        Cancel Event
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </PageTransition>
  );
}
