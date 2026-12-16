"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Bell, Calendar, CheckCheck, Gift, Play, User } from "lucide-react";
import { cn } from "cn";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { PageTransition } from "@/components/auvynt/page-transition";
import { Button } from "@/components/ui/button";

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuvynt();

  const iconFor = (cat: string) => {
    if (cat === "gift") return Gift;
    if (cat === "ecinema") return Play;
    if (cat === "account") return User;
    return Calendar;
  };

  return (
    <PageTransition className="auvynt-container py-12 lg:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
            <Bell className="size-3.5" aria-hidden="true" />
            Notifications
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            Activity &amp; Updates
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Registrations, event updates, eCinema room alerts, and gift
            deliveries.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={markAllNotificationsRead}
            className="h-10 rounded-full border-border shadow-none"
          >
            <CheckCheck className="size-4" aria-hidden="true" />
            Mark All Read ({unreadCount})
          </Button>
        )}
      </div>

      <ul className="mt-8 space-y-3">
        <AnimatePresence initial={false}>
          {notifications.map((item) => {
            const Icon = iconFor(item.category);
            return (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className={cn(
                  "flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center",
                  item.read
                    ? "border-border bg-background"
                    : "border-[var(--auvynt-green-ink)]/40 bg-[var(--auvynt-surface)]"
                )}
              >
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                  <Icon className="size-4 text-foreground" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    {!item.read && (
                      <span
                        className="auvynt-status-dot size-2 rounded-full bg-[#63dc38]"
                        aria-label="Unread"
                      />
                    )}
                    <h2 className="text-sm font-semibold text-foreground">
                      {item.title}
                    </h2>
                    <span className="text-xs text-muted-foreground">
                      • {item.timeLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                {item.href && (
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href={item.href} />}
                    onClick={() => markNotificationRead(item.id)}
                    className="rounded-full shadow-none"
                  >
                    Open
                  </Button>
                )}
                {!item.read && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => markNotificationRead(item.id)}
                    className="rounded-full text-xs"
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            </motion.li>
          );
        })}
        </AnimatePresence>
      </ul>
    </PageTransition>
  );
}
