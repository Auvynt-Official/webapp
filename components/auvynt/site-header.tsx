"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Bell,
  CalendarPlus,
  ChevronDown,
  LayoutDashboard,
  Menu,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import { cn } from "cn";
import { AuvyntMark } from "@/components/auvynt/auvynt-brand";
import { useAuvynt } from "@/components/auvynt/auvynt-provider";
import { ThemeToggleButton } from "@/components/auvynt/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AuthDialog } from "@/components/auvynt/auth-dialog";
import { SearchDialog } from "@/components/auvynt/search-dialog";

function DesktopNavLinks() {
  const pathname = usePathname();
  const { user } = useAuvynt();
  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-foreground",
                isCurrent("/explore") && "bg-muted text-foreground"
              )}
            />
          }
        >
          Explore
          <ChevronDown
            className="size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-56 rounded-xl border border-border bg-background p-1.5 shadow-none"
        >
          <DropdownMenuItem render={<Link href="/explore" />}>
            All Public Experiences
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/explore?format=Online" />}>
            Online Gatherings
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/explore?format=In-Person" />}>
            In-Person Events
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href="/explore?category=Special" />}>
            <Sparkles className="size-3.5" aria-hidden="true" />
            Special Moments
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Link
        href="/events"
        aria-current={isCurrent("/events") ? "page" : undefined}
        className={cn(
          "rounded-full px-3.5 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-foreground",
          isCurrent("/events") &&
            "bg-muted text-foreground underline decoration-[#63dc38] decoration-2 underline-offset-8"
        )}
      >
        Events
      </Link>

      <Link
        href="/ecinema"
        aria-current={isCurrent("/ecinema") ? "page" : undefined}
        className={cn(
          "rounded-full px-3.5 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-foreground",
          isCurrent("/ecinema") &&
            "bg-muted text-foreground underline decoration-[#63dc38] decoration-2 underline-offset-8"
        )}
      >
        eCinema
      </Link>

      <Link
        href="/gifting"
        aria-current={isCurrent("/gifting") ? "page" : undefined}
        className={cn(
          "rounded-full px-3.5 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-foreground",
          isCurrent("/gifting") &&
            "bg-muted text-foreground underline decoration-[#63dc38] decoration-2 underline-offset-8"
        )}
      >
        Gifting
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-foreground",
                (isCurrent("/notifications") || isCurrent("/account")) &&
                  "bg-muted text-foreground"
              )}
            />
          }
        >
          More
          <ChevronDown
            className="size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-56 rounded-xl border border-border bg-background p-1.5 shadow-none"
        >
          {user && <DropdownMenuItem render={<Link href="/events/create" />}>Host an Event</DropdownMenuItem>}
          <DropdownMenuItem render={<Link href="/notifications" />}>
            Notifications
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href="/account" />}>
            Account &amp; Organizer Tools
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}

function MobileNavList({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const { user } = useAuvynt();
  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav aria-label="Mobile" className="flex flex-col gap-1.5">
      {[
        ...(user ? [{ label: "Dashboard", href: "/dashboard" }] : []),
        { label: "Explore", href: "/explore" },
        { label: "Events", href: "/events" },
        { label: "eCinema", href: "/ecinema" },
        { label: "Gifting", href: "/gifting" },
        ...(user ? [{ label: "Host an Event", href: "/events/create" }] : []),
        ...(user ? [{ label: "Notifications", href: "/notifications" }] : []),
        { label: "Account", href: "/account" },
      ].map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={isCurrent(item.href) ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted",
            isCurrent(item.href) && "bg-muted font-semibold"
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function SiteHeader() {
  const { user, unreadCount, openAuthModal, setSearchOpen, signOut } =
    useAuvynt();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur-xs">
        <div className="auvynt-container flex min-h-16 items-center justify-between gap-4 py-2.5">
          {/* Brand Logo */}
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2 text-foreground transition-opacity hover:opacity-80"
          >
            <AuvyntMark />
            <span className="text-[15px] font-semibold tracking-[0.18em] uppercase">
              AUVYNT
            </span>
          </Link>

          {/* Primary Desktop Navigation */}
          <Suspense
            fallback={
              <div className="hidden h-9 w-80 lg:block" aria-hidden="true" />
            }
          >
            <DesktopNavLinks />
          </Suspense>

          {/* Right Utility & Auth Actions */}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Search events, rooms, and gifts"
              onClick={() => setSearchOpen(true)}
              className="size-9 rounded-full text-foreground hover:bg-muted"
            >
              <Search className="size-4" aria-hidden="true" />
            </Button>

            <ThemeToggleButton />

            {user && (
              <Link
                href="/notifications"
                aria-label={
                  unreadCount > 0
                    ? `Notifications (${unreadCount} unread)`
                    : "Notifications"
                }
                className="relative hidden size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted sm:inline-flex"
              >
                <Bell className="size-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span
                    className="auvynt-status-dot absolute top-2 right-2 size-2 rounded-full bg-[#63dc38] ring-2 ring-background"
                    aria-hidden="true"
                  />
                )}
              </Link>
            )}

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label={`Open account menu for ${user.name}`}
                      className="hidden size-10 items-center justify-center rounded-full border border-border bg-[var(--auvynt-surface)] p-0.5 text-foreground transition-colors hover:border-foreground/30 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:inline-flex"
                    />
                  }
                >
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold tracking-wide text-background">
                    {user.avatarInitials}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-64 rounded-2xl border border-border bg-background p-2 shadow-lg"
                >
                  <div className="flex items-center gap-3 rounded-xl bg-[var(--auvynt-surface)] p-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold tracking-wide text-background">
                      {user.avatarInitials}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{user.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{user.email}</span>
                    </span>
                  </div>
                  <DropdownMenuItem render={<Link href="/dashboard" />} className="mt-2 rounded-lg">
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/account" />} className="rounded-lg">
                    <User className="size-4" aria-hidden="true" />
                    Profile and settings
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/events/create" />} className="rounded-lg">
                    <CalendarPlus className="size-4" aria-hidden="true" />
                    Host an event
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="my-2" />
                  <DropdownMenuItem onClick={signOut} className="rounded-lg text-muted-foreground focus:text-foreground">
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => openAuthModal("signin")}
                className="hidden h-9 rounded-full border-border bg-background px-4 text-sm font-medium text-foreground shadow-none hover:bg-muted sm:inline-flex"
              >
                Sign In
              </Button>
            )}

            {!user && (
              <Button
                render={<Link href="/explore" />}
                className="hidden h-9 rounded-full bg-foreground px-4 text-sm font-medium text-background shadow-none hover:bg-foreground/85 sm:inline-flex"
              >
                Get Started
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            )}

            {/* Mobile Drawer Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Open navigation menu"
                    className="size-9 rounded-full border-border lg:hidden"
                  />
                }
              >
                <Menu className="size-4" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent side="right" className="w-72 border-l border-border bg-background p-6 shadow-none">
                <SheetHeader className="p-0 pb-4 text-left">
                  <SheetTitle className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] uppercase">
                    <AuvyntMark />
                    AUVYNT
                  </SheetTitle>
                </SheetHeader>
                <Suspense fallback={null}>
                  <MobileNavList onNavigate={() => setMobileOpen(false)} />
                </Suspense>
                <div className="mt-6 flex flex-col gap-2 border-t border-border pt-5">
                  {user ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        signOut();
                        setMobileOpen(false);
                      }}
                      className="h-10 rounded-full"
                    >
                      Sign Out ({user.name})
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal("signin");
                      }}
                      className="h-10 rounded-full"
                    >
                      Sign In
                    </Button>
                  )}
                  <Button
                    render={
                      <Link
                        href={user ? "/dashboard" : "/explore"}
                        onClick={() => setMobileOpen(false)}
                      />
                    }
                    className="h-10 rounded-full bg-foreground text-background"
                  >
                    {user ? "Open Dashboard" : "Get Started"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <AuthDialog />
      <SearchDialog />
    </>
  );
}
