"use client";

import { create } from "zustand";
import { apiRequest, ApiClientError, jsonBody } from "@/lib/api/client";
import {
  ApiExperience, ApiGift, ApiNotification, ApiUser,
  actionResponseSchema, authResponseSchema, createExperienceSchema, experiencePageSchema, experienceSchema, giftListSchema, notificationListSchema, userSchema,
} from "@/lib/api/schemas";

type ApiStore = {
  user: ApiUser | null;
  experiences: ApiExperience[];
  nextCursor: string | null;
  gifts: ApiGift[];
  giftsLoaded: boolean;
  notifications: ApiNotification[];
  ready: boolean;
  pending: boolean;
  error: string | null;
  experiencesLoaded: boolean;
  hydrate: () => Promise<void>;
  authenticate: (mode: "login" | "register", data: Record<string, string>) => Promise<void>;
  logout: () => Promise<void>;
  loadExperiences: (params?: URLSearchParams) => Promise<void>;
  loadGifts: () => Promise<void>;
  loadNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  joinExperience: (id: string) => Promise<void>;
  leaveExperience: (id: string) => Promise<void>;
  publishExperience: (id: string) => Promise<void>;
  cancelExperience: (id: string) => Promise<void>;
  saveProfile: (patch: { fullName?: string; bio?: string; avatarUrl?: string }) => Promise<void>;
  createExperience: (input: unknown) => Promise<ApiExperience>;
};

let sessionHydration: Promise<void> | null = null;

export const useApiStore = create<ApiStore>((set, get) => ({
  user: null,
  experiences: [],
  nextCursor: null,
  gifts: [],
  giftsLoaded: false,
  notifications: [],
  ready: false,
  pending: false,
  error: null,
  experiencesLoaded: false,
  hydrate: () => {
    if (sessionHydration) return sessionHydration;
    sessionHydration = (async () => {
      try {
        const user = await apiRequest("auth/session", userSchema.nullable());
        set({ user, ready: true });
      } catch (error) {
        set({ user: null, ready: true, error: error instanceof Error ? error.message : "Unable to load session." });
      } finally { sessionHydration = null; }
    })();
    return sessionHydration;
  },
  authenticate: async (mode, data) => {
    set({ pending: true, error: null });
    try {
      const result = await apiRequest("auth/" + mode, authResponseSchema.omit({ accessToken: true, refreshToken: true, tokenType: true, expiresIn: true }), { method: "POST", body: jsonBody(data) });
      set({ user: result.user, pending: false, ready: true });
    } catch (error) {
      set({ pending: false, error: error instanceof Error ? error.message : "Authentication failed." });
      throw error;
    }
  },
  logout: async () => {
    try { await apiRequest("auth/logout", userSchema.nullable(), { method: "POST", body: "{}" }); }
    finally { set({ user: null }); }
  },
  loadExperiences: async (params) => {
    set({ pending: true, error: null });
    try {
      const query = params?.toString();
      const result = await apiRequest(`experiences${query ? `?${query}` : ""}`, experiencePageSchema);
      set({ experiences: result.items, nextCursor: result.nextCursor, pending: false, experiencesLoaded: true });
    } catch (error) { set({ pending: false, experiences: [], nextCursor: null, experiencesLoaded: true, error: error instanceof Error ? error.message : "Unable to load experiences." }); }
  },
  loadGifts: async () => {
    try { const gifts = await apiRequest("gifts", giftListSchema); set({ gifts, giftsLoaded: true }); }
    catch (error) { set({ gifts: [], giftsLoaded: true, error: error instanceof Error ? error.message : "Unable to load gifts." }); }
  },
  loadNotifications: async () => {
    try { const notifications = await apiRequest("notifications", notificationListSchema); set({ notifications }); }
    catch (error) { set({ error: error instanceof Error ? error.message : "Unable to load notifications." }); }
  },
  markNotificationRead: async (id) => {
    await apiRequest(`notifications/${id}/read`, actionResponseSchema, { method: "PATCH" });
    set({ notifications: get().notifications.map((item) => item.id === id ? { ...item, readAt: new Date().toISOString() } : item) });
  },
  markAllNotificationsRead: async () => {
    await apiRequest("notifications/read-all", actionResponseSchema, { method: "PATCH" });
    const readAt = new Date().toISOString();
    set({ notifications: get().notifications.map((item) => item.readAt ? item : { ...item, readAt }) });
  },
  joinExperience: async (id) => { await apiRequest(`experiences/${id}/join`, actionResponseSchema, { method: "POST", body: "{}" }); },
  leaveExperience: async (id) => { await apiRequest(`experiences/${id}/leave`, actionResponseSchema, { method: "POST", body: "{}" }); },
  publishExperience: async (id) => {
    await apiRequest(`experiences/${id}/publish`, actionResponseSchema, { method: "POST", body: "{}" });
    set({ experiences: get().experiences.map((item) => item.id === id ? { ...item, status: "PUBLISHED" } : item) });
  },
  cancelExperience: async (id) => {
    await apiRequest(`experiences/${id}/cancel`, actionResponseSchema, { method: "POST", body: "{}" });
    set({ experiences: get().experiences.map((item) => item.id === id ? { ...item, status: "CANCELLED" } : item) });
  },
  saveProfile: async (patch) => {
    const user = await apiRequest("users/me", userSchema, { method: "PATCH", body: jsonBody(patch) });
    set({ user });
  },
  createExperience: async (input) => {
    const parsed = createExperienceSchema.parse(input);
    const experience = await apiRequest("experiences", experienceSchema, { method: "POST", body: jsonBody(parsed) });
    set({ experiences: [experience, ...get().experiences] });
    return experience;
  },
}));

export function userToAuvyntUser(user: ApiUser) {
  const name = user.fullName;
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "AU";
  return {
    id: user.id,
    name,
    email: user.email,
    handle: `@${user.username}`,
    avatarInitials: initials,
    avatarUrl: user.avatarUrl ?? undefined,
    bio: user.bio ?? "",
    verified: Boolean(user.emailVerified),
    notificationsEnabled: true,
    emailReminders: true,
    publicProfile: true,
  };
}

export function toAuvyntEvent(experience: ApiExperience) {
  const start = new Date(experience.startsAt);
  const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(start);
  const timeLabel = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(start);
  return {
    id: experience.id,
    slug: experience.slug,
    title: experience.title,
    subtitle: experience.description,
    description: experience.description,
    category: experience.type,
    badgeLabel: experience.type,
    badgeTone: "green" as const,
    dateLabel,
    timeLabel,
    isoDate: experience.startsAt,
    location: experience.location ?? undefined,
    ...(experience.capacity !== undefined && experience.capacity !== null ? { capacity: experience.capacity } : {}),
    status: experience.status === "ARCHIVED" ? "cancelled" as const : experience.status.toLowerCase() as "draft" | "published" | "cancelled",
  };
}

export function notificationToAuvynt(item: ApiNotification) {
  const href = item.referenceType === "EXPERIENCE" && item.referenceId ? `/events/${item.referenceId}` : undefined;
  const rawCategory = item.type.toLowerCase();
  const category = (["event", "ecinema", "gift", "account"] as const).find((value) => value === rawCategory) ?? "event";
  return { id: item.id, title: item.title, detail: item.body, category, timeLabel: new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.createdAt)), read: Boolean(item.readAt), href };
}

export function isApiError(error: unknown): error is ApiClientError { return error instanceof ApiClientError; }
