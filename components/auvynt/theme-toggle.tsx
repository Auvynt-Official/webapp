"use client";

import React, { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export type ColorSchemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "color-scheme";

function getSystemScheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredPreference(): ColorSchemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    if (val === "light" || val === "dark") return val;
  } catch {
    // Ignore storage access failures
  }
  return "system";
}

function applySchemeToMeta(pref: ColorSchemePreference) {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", pref === "system" ? "light dark" : pref);
  }
}

interface ThemeSnapshot {
  preference: ColorSchemePreference;
  systemScheme: "light" | "dark";
}

const SERVER_SNAPSHOT: ThemeSnapshot = {
  preference: "system",
  systemScheme: "light",
};

let cachedSnapshot: ThemeSnapshot = SERVER_SNAPSHOT;
const themeListeners = new Set<() => void>();

function refreshSnapshot() {
  const preference = getStoredPreference();
  const systemScheme = getSystemScheme();
  if (
    cachedSnapshot.preference !== preference ||
    cachedSnapshot.systemScheme !== systemScheme
  ) {
    cachedSnapshot = { preference, systemScheme };
  }
  applySchemeToMeta(preference);
  return cachedSnapshot;
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      themeListeners.delete(listener);
    };
  }

  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  const notify = () => {
    refreshSnapshot();
    themeListeners.forEach((l) => l());
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) notify();
  };

  mql.addEventListener("change", notify);
  window.addEventListener("storage", onStorage);

  return () => {
    themeListeners.delete(listener);
    mql.removeEventListener("change", notify);
    window.removeEventListener("storage", onStorage);
  };
}

function getThemeSnapshot(): ThemeSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  return refreshSnapshot();
}

function getServerThemeSnapshot(): ThemeSnapshot {
  return SERVER_SNAPSHOT;
}

export function useColorScheme() {
  const { preference, systemScheme } = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const setScheme = (next: ColorSchemePreference) => {
    try {
      if (next === "system") {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // Ignore storage failures
    }
    refreshSnapshot();
    themeListeners.forEach((l) => l());
  };

  // Two-state toggle logic per Modern Web Guidance dark-mode-toggle:
  // If target matches system preference, remove stored value so OS changes stay tracked.
  const toggleTwoState = () => {
    const currentRendered = preference === "system" ? systemScheme : preference;
    const target: "light" | "dark" =
      currentRendered === "dark" ? "light" : "dark";
    if (target === systemScheme) {
      setScheme("system");
    } else {
      setScheme(target);
    }
  };

  const rendered = preference === "system" ? systemScheme : preference;

  return { preference, systemScheme, rendered, setScheme, toggleTwoState };
}

export function ThemeToggleButton({ className }: { className?: string }) {
  const { rendered, toggleTwoState } = useColorScheme();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTwoState}
      aria-label={
        rendered === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      className={cn(
        "size-9 rounded-full text-foreground hover:bg-muted",
        className
      )}
    >
      <Moon className="theme-icon-moon size-4" aria-hidden="true" />
      <Sun className="theme-icon-sun size-4" aria-hidden="true" />
    </Button>
  );
}

export function ThemeThreeStateSelector() {
  const { preference, systemScheme, setScheme } = useColorScheme();

  const options: {
    id: ColorSchemePreference;
    label: string;
    detail: string;
    icon: typeof Monitor;
  }[] = [
    {
      id: "system",
      label: "System",
      detail: `Currently ${systemScheme}`,
      icon: Monitor,
    },
    {
      id: "light",
      label: "Light",
      detail: "White surface",
      icon: Sun,
    },
    {
      id: "dark",
      label: "Dark",
      detail: "Obsidian surface",
      icon: Moon,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = preference === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => setScheme(opt.id)}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3 text-left transition-colors",
              active
                ? "border-foreground bg-muted"
                : "border-border bg-background hover:bg-muted/60"
            )}
          >
            <Icon className="size-4 shrink-0 text-foreground" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-foreground">
                {opt.label}
              </p>
              <p className="text-[11px] text-muted-foreground">{opt.detail}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
