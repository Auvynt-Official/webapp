"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Bell, Calendar, CheckCheck, Gift, Play, User } from "lucide-react";
import { cn } from "cn";
import { notificationToAuvynt, useApiStore } from "@/lib/api/store";
import { PageTransition } from "@/components/auvynt/page-transition";
import { Button } from "@/components/ui/button";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";

export default function NotificationsPage() {
  const { user, openAuthModal } = useAuvynt();
  const sessionReady = useApiStore((store) => store.ready);
  const apiNotifications = useApiStore((store) => store.notifications);
  const loadNotifications = useApiStore((store) => store.loadNotifications);
  const markNotificationRead = useApiStore((store) => store.markNotificationRead);
  const markAllNotificationsRead = useApiStore((store) => store.markAllNotificationsRead);
  const notifications = apiNotifications.map(notificationToAuvynt);
  const unreadCount = notifications.filter((item) => !item.read).length;
  useEffect(() => { if (user) void loadNotifications(); }, [loadNotifications, user]);

  if (!sessionReady) {
    return <PageTransition className="auvynt-container py-16"><p role="status" className="text-center text-sm text-muted-foreground">Checking your session…</p></PageTransition>;
  }
  if (!user) {
    return <PageTransition className="auvynt-container py-16 lg:py-20"><div className="mx-auto max-w-lg rounded-3xl border border-border bg-background px-6 py-10 text-center sm:px-10"><span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-foreground text-background"><Bell className="size-5" aria-hidden="true" /></span><h1 className="mt-5 text-2xl font-semibold tracking-tight">Sign in to view notifications</h1><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Your activity and updates are connected to your Auvynt account.</p><Button onClick={() => openAuthModal("signin")} className="mt-6 rounded-full bg-foreground text-background">Sign in to continue</Button></div></PageTransition>;
  }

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

      {notifications.length === 0 ? <div className="mt-8 rounded-2xl border border-dashed border-border p-12 text-center"><p className="text-sm font-medium">No notifications</p><p className="mt-1 text-sm text-muted-foreground">New account activity will appear here.</p></div> : <ul className="mt-8 space-y-3">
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
      </ul>}
    </PageTransition>
  );
}
