import React from "react";
import Link from "next/link";
import { Globe, PlaySquare } from "lucide-react";
import { AuvyntMark } from "@/components/auvynt/auvynt-brand";

const FOOTER_LINKS = [
  { label: "About", href: "/explore" },
  { label: "Careers", href: "/account" },
  { label: "Blog", href: "/explore?category=Special" },
  { label: "Help", href: "/notifications" },
  { label: "Terms", href: "/account#privacy" },
  { label: "Privacy", href: "/account#privacy" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/40 bg-[#0a0b0a] text-white">
      <div className="auvynt-container flex flex-col items-start justify-between gap-6 py-7 md:flex-row md:items-center">
        {/* Brand */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-full py-1 text-white transition-opacity hover:opacity-80"
        >
          <AuvyntMark inverted className="h-5 w-7" />
          <span className="text-sm font-semibold tracking-[0.18em] uppercase">
            AUVYNT
          </span>
        </Link>

        {/* Navigation Links */}
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/75">
            {FOOTER_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Socials & Brand Phrase */}
        <div className="flex flex-wrap items-center gap-4 text-white/80">
          <div className="flex items-center gap-3.5">
            <Link
              href="/ecinema"
              aria-label="Auvynt Discord community"
              className="transition-colors hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-4"
                aria-hidden="true"
              >
                <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.01.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12z" />
              </svg>
            </Link>
            <Link
              href="/explore"
              aria-label="Auvynt on X"
              className="transition-colors hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-3.5"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </Link>
            <Link
              href="/ecinema"
              aria-label="Auvynt YouTube channel"
              className="transition-colors hover:text-white"
            >
              <PlaySquare className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/explore"
              aria-label="Auvynt Global"
              className="transition-colors hover:text-white"
            >
              <Globe className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <span className="hidden h-4 w-px bg-white/20 sm:inline-block" aria-hidden="true" />
          <span className="text-xs font-medium tracking-tight text-white/80">
            Beyond the Ordinary.
          </span>
        </div>
      </div>
    </footer>
  );
}
