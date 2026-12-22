"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Gift, Heart, Sparkles } from "lucide-react";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { useApiStore } from "@/lib/api/store";
import { Button } from "@/components/ui/button";

export default function GiftingPage() {
  const { user, openAuthModal } = useAuvynt();
  const gifts = useApiStore((store) => store.gifts);
  const giftsLoaded = useApiStore((store) => store.giftsLoaded);
  const loadGifts = useApiStore((store) => store.loadGifts);
  const loading = Boolean(user && !giftsLoaded);

  useEffect(() => {
    if (!user) return;
    void loadGifts();
  }, [loadGifts, user]);

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-[var(--auvynt-surface)] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -top-20 -right-12 size-64 rounded-full bg-[#63dc38]/10 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium">
            <Gift className="size-3.5" aria-hidden="true" /> Digital gifting
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Make the moment mean more.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Send a thoughtful digital gift to someone you care about, with a personal message and a connection to the experiences you share.
          </p>
          {!user && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => openAuthModal("signup")} className="rounded-full bg-foreground text-background">
                Create an account <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button variant="outline" onClick={() => openAuthModal("signin")} className="rounded-full border-border bg-background">
                Sign in
              </Button>
            </div>
          )}
        </div>
      </section>

      {!user ? (
        <section className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="How gifting works">
          <article className="rounded-2xl border border-border bg-background p-5">
            <Gift className="size-5 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
            <h2 className="mt-4 text-sm font-semibold">Choose a gift</h2>
            <p className="mt-1 text-sm text-muted-foreground">Browse the available catalogue after signing in.</p>
          </article>
          <article className="rounded-2xl border border-border bg-background p-5">
            <Heart className="size-5 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
            <h2 className="mt-4 text-sm font-semibold">Make it personal</h2>
            <p className="mt-1 text-sm text-muted-foreground">Add a message for the person receiving it.</p>
          </article>
          <article className="rounded-2xl border border-border bg-background p-5">
            <Sparkles className="size-5 text-[var(--auvynt-green-ink)]" aria-hidden="true" />
            <h2 className="mt-4 text-sm font-semibold">Share the moment</h2>
            <p className="mt-1 text-sm text-muted-foreground">Send a gift on its own or connect it to a shared experience.</p>
          </article>
        </section>
      ) : (
        <section className="mt-8">
          <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Gift catalogue</h2>
              <p className="mt-1 text-sm text-muted-foreground">Available gifts from the Auvynt catalogue.</p>
            </div>
            <Button variant="outline" render={<Link href="/dashboard/gifting" />} className="rounded-full">Gift activity</Button>
          </div>
          {loading ? (
            <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading gifts…</p>
          ) : gifts.length ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gifts.map((gift) => (
                <li key={gift.id} className="rounded-2xl border border-border bg-background p-5">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--auvynt-surface)]"><Gift className="size-5" aria-hidden="true" /></span>
                  <h3 className="mt-4 font-semibold">{gift.name}</h3>
                  {gift.description && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{gift.description}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-border p-10 text-center">
              <Gift className="mx-auto size-6 text-muted-foreground" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold">No gifts are available yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">The catalogue is empty or could not be loaded. Try again later.</p>
            </div>
          )}
        </section>
      )}
    </PageTransition>
  );
}
