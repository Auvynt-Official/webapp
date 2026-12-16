"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { Check, Shield, UserCheck, Volume2 } from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { ThemeThreeStateSelector } from "@/components/auvynt/theme-toggle";
import { UserRole } from "@/lib/auvynt-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const ROLES: { id: UserRole; label: string; scope: string }[] = [
  {
    id: "user",
    label: "Registered User",
    scope: "RSVP to events, join eCinema rooms, send & claim digital gifts.",
  },
  {
    id: "organizer",
    label: "Event Organizer",
    scope: "Create, publish, and manage event registrations and capacity.",
  },
  {
    id: "business",
    label: "Business Account",
    scope: "Represent a brand or organization with business-facing capabilities.",
  },
  {
    id: "admin",
    label: "Administrator",
    scope: "Review listings, user reports, and operational platform health.",
  },
];

function ECinemaAudioSettingsCard() {
  const { audioSettings, updateAudioSettings } = useAuvynt();
  const duckRangeId = useId();

  return (
    <section
      id="ecinema-audio"
      className="rounded-2xl border border-border bg-[var(--auvynt-surface)] p-6 text-left"
    >
      <div className="flex items-center gap-2">
        <Volume2
          className="size-4 text-[var(--auvynt-green-ink)]"
          aria-hidden="true"
        />
        <h2 className="text-base font-semibold">
          eCinema Voice &amp; Audio Ducking
        </h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Control whether watching or game volume automatically lowers while
        participants are talking in voice chat.
      </p>

      <div className="mt-4 space-y-4">
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-background p-3.5 text-sm">
          <div>
            <p className="font-medium text-foreground">
              Auto-reduce media volume when users talk
            </p>
            <p className="text-xs text-muted-foreground">
              Enabled by default. Disable to keep media at 100% of your set
              volume during voice chat.
            </p>
          </div>
          <input
            type="checkbox"
            checked={audioSettings.autoDuckOnSpeech}
            onChange={(e) =>
              updateAudioSettings({ autoDuckOnSpeech: e.target.checked })
            }
            className="size-4 shrink-0 accent-[#399e17]"
          />
        </label>

        {audioSettings.autoDuckOnSpeech && (
          <div className="rounded-xl border border-border bg-background p-3.5">
            <div className="flex items-center justify-between text-xs">
              <Label htmlFor={duckRangeId} className="font-medium">
                Ducked volume level while talking
              </Label>
              <span className="font-mono font-semibold text-foreground">
                {audioSettings.duckTargetPercent}%
              </span>
            </div>
            <input
              id={duckRangeId}
              type="range"
              min={10}
              max={80}
              step={5}
              value={audioSettings.duckTargetPercent}
              aria-valuetext={`${audioSettings.duckTargetPercent} percent`}
              onChange={(e) =>
                updateAudioSettings({
                  duckTargetPercent: Number(e.target.value),
                })
              }
              className="mt-2 h-2 w-full cursor-pointer accent-[#399e17]"
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default function AccountPage() {
  const { user, openAuthModal, signOut, updateProfile, switchRole, events } =
    useAuvynt();

  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [saved, setSaved] = useState(false);

  const nameId = useId();
  const bioId = useId();

  if (!user) {
    return (
      <PageTransition className="auvynt-container py-16 lg:py-20">
        <div className="mx-auto max-w-xl space-y-6 text-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Account &amp; Platform Settings
            </h1>
            <p className="mx-auto mt-2 max-w-[46ch] text-sm text-muted-foreground">
              Sign in to manage your profile and organizer roles, or configure
              your appearance and eCinema audio settings below.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                onClick={() => openAuthModal("signin")}
                className="h-11 rounded-full bg-primary px-6 text-primary-foreground shadow-none"
              >
                Sign In
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => openAuthModal("signup")}
                className="h-11 rounded-full border-border px-6 shadow-none"
              >
                Create Account
              </Button>
            </div>
          </div>

          <section className="rounded-2xl border border-border bg-[var(--auvynt-surface)] p-6 text-left">
            <h2 className="text-sm font-semibold">Appearance</h2>
            <p className="mt-1 mb-4 text-xs text-muted-foreground">
              Choose how Auvynt adapts to your system theme.
            </p>
            <ThemeThreeStateSelector />
          </section>

          <ECinemaAudioSettingsCard />
        </div>
      </PageTransition>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      bio: bio.trim(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
            <UserCheck
              className="size-3.5 text-[var(--auvynt-green-ink)]"
              aria-hidden="true"
            />
            Account &amp; Preferences
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            {user.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.email} • {user.handle}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={signOut}
          className="h-10 rounded-full border-border shadow-none"
        >
          Sign Out
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Profile Form */}
        <section className="rounded-2xl border border-border bg-background p-6">
          <h2 className="text-lg font-semibold">Profile Details</h2>
          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor={nameId}>Display name</Label>
              <Input
                id={nameId}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 rounded-xl shadow-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={bioId}>Bio</Label>
              <Textarea
                id={bioId}
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="rounded-xl shadow-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button
                type="submit"
                className="h-10 rounded-full bg-primary px-6 text-sm text-primary-foreground shadow-none"
              >
                Save Profile
              </Button>
              {saved && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--auvynt-green-ink)]"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  Saved
                </span>
              )}
            </div>
          </form>

          {/* Privacy & Notifications */}
          <div id="privacy" className="mt-8 border-t border-border pt-6">
            <h2 className="text-lg font-semibold">
              Notification &amp; Privacy Preferences
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border p-3.5">
                <span>In-app registration &amp; gift alerts</span>
                <input
                  type="checkbox"
                  checked={user.notificationsEnabled}
                  onChange={(e) =>
                    updateProfile({ notificationsEnabled: e.target.checked })
                  }
                  className="size-4 accent-[#399e17]"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border p-3.5">
                <span>Email reminders for upcoming events</span>
                <input
                  type="checkbox"
                  checked={user.emailReminders}
                  onChange={(e) =>
                    updateProfile({ emailReminders: e.target.checked })
                  }
                  className="size-4 accent-[#399e17]"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border p-3.5">
                <span>Public organizer profile visibility</span>
                <input
                  type="checkbox"
                  checked={user.publicProfile}
                  onChange={(e) =>
                    updateProfile({ publicProfile: e.target.checked })
                  }
                  className="size-4 accent-[#399e17]"
                />
              </label>
            </div>
          </div>
        </section>

        {/* Appearance, Audio Ducking, Role Perspective & Admin Basics */}
        <section className="space-y-6">
          <div className="rounded-2xl border border-border bg-[var(--auvynt-surface)] p-6">
            <h2 className="text-base font-semibold">Appearance</h2>
            <p className="mt-1 mb-4 text-xs text-muted-foreground">
              Follow your OS setting or pin Light or Dark mode.
            </p>
            <ThemeThreeStateSelector />
          </div>

          <ECinemaAudioSettingsCard />

          <div className="rounded-2xl border border-border bg-[var(--auvynt-surface)] p-6">
            <div className="flex items-center gap-2">
              <Shield
                className="size-4 text-[var(--auvynt-green-ink)]"
                aria-hidden="true"
              />
              <h2 className="text-lg font-semibold">Platform Role</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Preview role-based capabilities defined in the Auvynt PRD.
            </p>

            <div className="mt-4 space-y-2.5">
              {ROLES.map((role) => {
                const active = user.role === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => switchRole(role.id)}
                    className={cn(
                      "w-full rounded-xl border p-3.5 text-left transition-colors",
                      active
                        ? "border-foreground bg-background"
                        : "border-border bg-background/60 hover:bg-background"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">
                        {role.label}
                      </span>
                      {active && (
                        <span className="rounded-full bg-[#63dc38] px-2.5 py-0.5 text-[10px] font-semibold text-[#0a0b0a]">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {role.scope}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {user.role === "admin" && (
            <div className="rounded-2xl border border-border bg-background p-6">
              <h3 className="text-base font-semibold">
                Essential Admin Overview
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Moderation and platform listing health snapshot.
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl border border-border p-3">
                  <dt className="text-xs text-muted-foreground">
                    Published Events
                  </dt>
                  <dd className="mt-1 text-xl font-bold">
                    {events.filter((e) => e.status === "published").length}
                  </dd>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <dt className="text-xs text-muted-foreground">
                    Open Reports
                  </dt>
                  <dd className="mt-1 text-xl font-bold">0</dd>
                </div>
              </dl>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-background p-6">
            <h3 className="text-sm font-semibold">Quick Links</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/events/create" />}
                className="rounded-full shadow-none"
              >
                Host an Event
              </Button>
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/ecinema" />}
                className="rounded-full shadow-none"
              >
                Open eCinema
              </Button>
              <Button
                variant="outline"
                size="sm"
                render={<Link href="/gifting" />}
                className="rounded-full shadow-none"
              >
                Send a Gift
              </Button>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
