"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import { MotionConfig } from "motion/react";
import {
  AuvyntAudioSettings,
  AuvyntEvent,
  AuvyntNotification,
  AuvyntUser,
  DEFAULT_AUDIO_SETTINGS,
  DIGITAL_GIFTS,
  GiftTransaction,
  INITIAL_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_WATCH_ROOMS,
  RoomContentType,
  UserRole,
  WatchRoom,
} from "@/lib/auvynt-data";

interface AuthModalState {
  open: boolean;
  mode: "signin" | "signup" | "reset";
}

interface PersistedState {
  user: AuvyntUser | null;
  audioSettings: AuvyntAudioSettings;
  events: AuvyntEvent[];
  registeredEventIds: string[];
  rooms: WatchRoom[];
  transactions: GiftTransaction[];
  notifications: AuvyntNotification[];
}

interface AuvyntContextValue extends PersistedState {
  gifts: typeof DIGITAL_GIFTS;
  unreadCount: number;
  authModal: AuthModalState;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  openAuthModal: (mode?: "signin" | "signup" | "reset") => void;
  closeAuthModal: () => void;
  signIn: (email: string, name?: string) => void;
  signOut: () => void;
  updateProfile: (patch: Partial<AuvyntUser>) => void;
  updateAudioSettings: (patch: Partial<AuvyntAudioSettings>) => void;
  switchRole: (role: UserRole) => void;
  toggleRsvp: (eventId: string) => void;
  createEvent: (
    event: Omit<
      AuvyntEvent,
      "id" | "slug" | "attendingCount" | "attendingLabel" | "featured" | "status"
    >
  ) => AuvyntEvent;
  cancelEvent: (eventId: string) => void;
  createRoom: (payload: {
    title: string;
    contentType: RoomContentType;
    gameGenre?: string;
    sourceLabel: string;
    access: "Public" | "Invite Link";
  }) => WatchRoom;
  toggleRoomPlay: (roomId: string) => void;
  seekRoom: (roomId: string, seconds: number) => void;
  toggleParticipantControl: (roomId: string, participantId: string) => void;
  toggleParticipantMic: (roomId: string, participantId: string) => void;
  toggleParticipantCam: (roomId: string, participantId: string) => void;
  toggleParticipantSpeaking: (roomId: string, participantId: string) => void;
  sendRoomMessage: (roomId: string, text: string) => void;
  sendPrivateMessage: (
    roomId: string,
    participantId: string,
    text: string
  ) => void;
  sendGift: (payload: {
    giftId: string;
    recipientName: string;
    recipientEmail: string;
    message: string;
  }) => GiftTransaction;
  claimGift: (transactionId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const STORAGE_KEY = "auvynt_state_v3";

const DEFAULT_STATE: PersistedState = {
  user: null,
  audioSettings: DEFAULT_AUDIO_SETTINGS,
  events: INITIAL_EVENTS,
  registeredEventIds: [],
  rooms: INITIAL_WATCH_ROOMS,
  transactions: INITIAL_TRANSACTIONS,
  notifications: INITIAL_NOTIFICATIONS,
};

let currentState: PersistedState = DEFAULT_STATE;
let hydratedFromStorage = false;
const listeners = new Set<() => void>();

function readInitialFromStorage(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  if (hydratedFromStorage) return currentState;
  hydratedFromStorage = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      currentState = {
        user: parsed.user !== undefined ? parsed.user : DEFAULT_STATE.user,
        audioSettings: parsed.audioSettings
          ? { ...DEFAULT_AUDIO_SETTINGS, ...parsed.audioSettings }
          : DEFAULT_STATE.audioSettings,
        events: Array.isArray(parsed.events)
          ? parsed.events
          : DEFAULT_STATE.events,
        registeredEventIds: Array.isArray(parsed.registeredEventIds)
          ? parsed.registeredEventIds
          : DEFAULT_STATE.registeredEventIds,
        rooms: Array.isArray(parsed.rooms) ? parsed.rooms : DEFAULT_STATE.rooms,
        transactions: Array.isArray(parsed.transactions)
          ? parsed.transactions
          : DEFAULT_STATE.transactions,
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : DEFAULT_STATE.notifications,
      };
    }
  } catch {
    currentState = DEFAULT_STATE;
  }
  return currentState;
}

function updateStore(updater: (prev: PersistedState) => PersistedState) {
  currentState = updater(currentState);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
    } catch {
      // Ignore storage quota errors
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  readInitialFromStorage();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return readInitialFromStorage();
}

function getServerSnapshot() {
  return DEFAULT_STATE;
}

const AuvyntContext = createContext<AuvyntContextValue | null>(null);

export function AuvyntProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [authModal, setAuthModal] = useState<AuthModalState>({
    open: false,
    mode: "signin",
  });
  const [searchOpen, setSearchOpen] = useState(false);

  const openAuthModal = useCallback(
    (mode: "signin" | "signup" | "reset" = "signin") => {
      setAuthModal({ open: true, mode });
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const signIn = useCallback(
    (email: string, name?: string) => {
      const cleanName =
        name?.trim() ||
        email
          .split("@")[0]
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
      const initials = cleanName
        .split(" ")
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");

      updateStore((prev) => ({
        ...prev,
        user: {
          id: `usr-${Date.now()}`,
          name: cleanName,
          email,
          handle: `@${email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "")}`,
          role: "organizer",
          avatarInitials: initials || "AU",
          bio: "Member of the Auvynt community.",
          verified: true,
          notificationsEnabled: true,
          emailReminders: true,
          publicProfile: true,
        },
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: "Signed in to Auvynt",
            detail: `Welcome back, ${cleanName}. Your passes and rooms are ready.`,
            category: "account",
            timeLabel: "Just now",
            read: false,
            href: "/account",
          },
          ...prev.notifications,
        ],
      }));
      closeAuthModal();
    },
    [closeAuthModal]
  );

  const signOut = useCallback(() => {
    updateStore((prev) => ({ ...prev, user: null }));
  }, []);

  const updateProfile = useCallback((patch: Partial<AuvyntUser>) => {
    updateStore((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, ...patch } : prev.user,
    }));
  }, []);

  const updateAudioSettings = useCallback(
    (patch: Partial<AuvyntAudioSettings>) => {
      updateStore((prev) => ({
        ...prev,
        audioSettings: { ...prev.audioSettings, ...patch },
      }));
    },
    []
  );

  const switchRole = useCallback((role: UserRole) => {
    updateStore((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, role } : prev.user,
    }));
  }, []);

  const toggleRsvp = useCallback(
    (eventId: string) => {
      if (!state.user) {
        openAuthModal("signin");
        return;
      }
      updateStore((prev) => {
        const target = prev.events.find((e) => e.id === eventId);
        if (!target) return prev;
        const already = prev.registeredEventIds.includes(eventId);
        const nextIds = already
          ? prev.registeredEventIds.filter((id) => id !== eventId)
          : [...prev.registeredEventIds, eventId];
        const nextEvents = prev.events.map((ev) => {
          if (ev.id !== eventId) return ev;
          const nextCount = already
            ? Math.max(0, ev.attendingCount - 1)
            : ev.attendingCount + 1;
          const label =
            nextCount >= 1000
              ? `${Math.round(nextCount / 1000)}K attending`
              : `${nextCount} attending`;
          return { ...ev, attendingCount: nextCount, attendingLabel: label };
        });
        return {
          ...prev,
          events: nextEvents,
          registeredEventIds: nextIds,
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: already
                ? `RSVP Cancelled: ${target.title}`
                : `RSVP Confirmed: ${target.title}`,
              detail: already
                ? "Your spot has been released."
                : `Confirmed for ${target.dateLabel} • ${target.timeLabel}.`,
              category: "event",
              timeLabel: "Just now",
              read: false,
              href: `/events/${target.slug}`,
            },
            ...prev.notifications,
          ],
        };
      });
    },
    [openAuthModal, state.user]
  );

  const createEvent: AuvyntContextValue["createEvent"] = useCallback(
    (payload) => {
      const slug = `${payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;
      const needsLiveRoom = payload.format !== "In-Person";
      const roomId = `room-evt-${Date.now().toString().slice(-5)}`;
      const resolvedJoinUrl = needsLiveRoom
        ? `/ecinema/room/${roomId}`
        : payload.joinUrl;

      const newEvent: AuvyntEvent = {
        ...payload,
        joinUrl: resolvedJoinUrl,
        id: `evt-${Date.now()}`,
        slug,
        attendingCount: 1,
        attendingLabel: "1 attending",
        featured: false,
        status: "published",
      };

      const newRoom: WatchRoom | null = needsLiveRoom
        ? {
            id: roomId,
            title: payload.title,
            contentType: "movie",
            hostName: payload.organizer,
            hostHandle: payload.organizerHandle,
            sourceLabel: `${payload.format} Event Room`,
            access: "Public",
            viewerCount: 1,
            isLive: true,
            isPlaying: true,
            progressSeconds: 0,
            durationSeconds: 3600,
            posterImage: payload.coverImage,
            participants: [
              {
                id: "self",
                name: payload.organizer,
                handle: payload.organizerHandle,
                initials: payload.organizer
                  .split(" ")
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() ?? "")
                  .join("") || "OR",
                role: "Host",
                canControlPlayback: true,
                micEnabled: true,
                camEnabled: true,
                isSpeaking: false,
              },
            ],
            messages: [
              {
                id: `msg-${Date.now()}`,
                authorId: "self",
                author: payload.organizer,
                handle: payload.organizerHandle,
                initials: "OR",
                text: `Welcome to ${payload.title}!`,
                timestamp: "Now",
              },
            ],
            privateChats: {},
          }
        : null;

      updateStore((prev) => ({
        ...prev,
        events: [newEvent, ...prev.events],
        rooms: newRoom ? [newRoom, ...prev.rooms] : prev.rooms,
        registeredEventIds: [newEvent.id, ...prev.registeredEventIds],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: `Event Published: ${newEvent.title}`,
            detail: `Your event is live for ${newEvent.dateLabel}.`,
            category: "event",
            timeLabel: "Just now",
            read: false,
            href: `/events/${newEvent.slug}`,
          },
          ...prev.notifications,
        ],
      }));
      return newEvent;
    },
    []
  );

  const cancelEvent = useCallback((eventId: string) => {
    updateStore((prev) => {
      const target = prev.events.find((e) => e.id === eventId);
      return {
        ...prev,
        events: prev.events.map((ev) =>
          ev.id === eventId ? { ...ev, status: "cancelled" } : ev
        ),
        notifications: target
          ? [
              {
                id: `notif-${Date.now()}`,
                title: `Event Cancelled: ${target.title}`,
                detail: "Registered attendees have been notified.",
                category: "event",
                timeLabel: "Just now",
                read: false,
                href: `/events/${target.slug}`,
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      };
    });
  }, []);

  const createRoom: AuvyntContextValue["createRoom"] = useCallback(
    ({ title, contentType, gameGenre, sourceLabel, access }) => {
      const hostName = state.user?.name ?? "You (Host)";
      const initials = state.user?.avatarInitials ?? "YO";
      const newRoom: WatchRoom = {
        id: `room-${Date.now().toString().slice(-5)}`,
        title,
        contentType,
        gameGenre: contentType === "game" ? gameGenre || "Co-op Arcade" : undefined,
        gameMode: contentType === "game" ? "Live Interactive Session" : undefined,
        hostName,
        hostHandle: state.user?.handle ?? "@you",
        sourceLabel,
        access,
        viewerCount: 1,
        isLive: true,
        isPlaying: true,
        progressSeconds: 0,
        durationSeconds: 3600,
        posterImage:
          contentType === "game"
            ? "/images/event-afterglow.jpg"
            : "/images/ecinema-scene.jpg",
        participants: [
          {
            id: "self",
            name: hostName,
            handle: state.user?.handle ?? "@you",
            initials,
            role: "Host",
            canControlPlayback: true,
            micEnabled: true,
            camEnabled: true,
            isSpeaking: false,
          },
          {
            id: "p1",
            name: "Julian Vance",
            handle: "@julianv",
            initials: "JV",
            role: "Participant",
            canControlPlayback: false,
            micEnabled: true,
            camEnabled: true,
            isSpeaking: false,
          },
        ],
        messages: [
          {
            id: `msg-${Date.now()}`,
            authorId: "self",
            author: hostName,
            handle: state.user?.handle ?? "@you",
            initials,
            text:
              contentType === "game"
                ? "Game room launched. Share the link to invite players and spectators."
                : "Watch room opened. Share the invite link to watch together.",
            timestamp: "Now",
          },
        ],
        privateChats: {},
      };
      updateStore((prev) => ({
        ...prev,
        rooms: [newRoom, ...prev.rooms],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title:
              contentType === "game"
                ? `eCinema Game Room Created: ${title}`
                : `eCinema Room Created: ${title}`,
            detail: "Share your room link to invite friends.",
            category: "ecinema",
            timeLabel: "Just now",
            read: false,
            href: "/ecinema",
          },
          ...prev.notifications,
        ],
      }));
      return newRoom;
    },
    [state.user]
  );

  const toggleRoomPlay = useCallback((roomId: string) => {
    updateStore((prev) => ({
      ...prev,
      rooms: prev.rooms.map((room) =>
        room.id === roomId ? { ...room, isPlaying: !room.isPlaying } : room
      ),
    }));
  }, []);

  const seekRoom = useCallback((roomId: string, seconds: number) => {
    updateStore((prev) => ({
      ...prev,
      rooms: prev.rooms.map((room) =>
        room.id === roomId
          ? {
              ...room,
              progressSeconds: Math.max(
                0,
                Math.min(room.durationSeconds, seconds)
              ),
            }
          : room
      ),
    }));
  }, []);

  const toggleParticipantControl = useCallback(
    (roomId: string, participantId: string) => {
      updateStore((prev) => ({
        ...prev,
        rooms: prev.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                participants: room.participants.map((p) =>
                  p.id === participantId
                    ? { ...p, canControlPlayback: !p.canControlPlayback }
                    : p
                ),
              }
            : room
        ),
      }));
    },
    []
  );

  const toggleParticipantMic = useCallback(
    (roomId: string, participantId: string) => {
      updateStore((prev) => ({
        ...prev,
        rooms: prev.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                participants: room.participants.map((p) =>
                  p.id === participantId
                    ? {
                        ...p,
                        micEnabled: !p.micEnabled,
                        isSpeaking: p.micEnabled ? false : p.isSpeaking,
                      }
                    : p
                ),
              }
            : room
        ),
      }));
    },
    []
  );

  const toggleParticipantCam = useCallback(
    (roomId: string, participantId: string) => {
      updateStore((prev) => ({
        ...prev,
        rooms: prev.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                participants: room.participants.map((p) =>
                  p.id === participantId
                    ? { ...p, camEnabled: !p.camEnabled }
                    : p
                ),
              }
            : room
        ),
      }));
    },
    []
  );

  const toggleParticipantSpeaking = useCallback(
    (roomId: string, participantId: string) => {
      updateStore((prev) => ({
        ...prev,
        rooms: prev.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                participants: room.participants.map((p) =>
                  p.id === participantId
                    ? {
                        ...p,
                        micEnabled: !p.isSpeaking ? true : p.micEnabled,
                        isSpeaking: !p.isSpeaking,
                      }
                    : p
                ),
              }
            : room
        ),
      }));
    },
    []
  );

  const sendRoomMessage = useCallback(
    (roomId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const author = state.user?.name ?? "You";
      const initials = state.user?.avatarInitials ?? "YO";
      const handle = state.user?.handle ?? "@you";
      const time = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      updateStore((prev) => ({
        ...prev,
        rooms: prev.rooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                messages: [
                  ...room.messages,
                  {
                    id: `msg-${Date.now()}`,
                    authorId: "self",
                    author,
                    handle,
                    initials,
                    text: clean,
                    timestamp: time,
                  },
                ],
              }
            : room
        ),
      }));
    },
    [state.user]
  );

  const sendPrivateMessage = useCallback(
    (roomId: string, participantId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const author = state.user?.name ?? "You";
      const initials = state.user?.avatarInitials ?? "YO";
      const handle = state.user?.handle ?? "@you";
      const time = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      updateStore((prev) => ({
        ...prev,
        rooms: prev.rooms.map((room) => {
          if (room.id !== roomId) return room;
          const existing = room.privateChats[participantId] ?? [];
          return {
            ...room,
            privateChats: {
              ...room.privateChats,
              [participantId]: [
                ...existing,
                {
                  id: `pm-${Date.now()}`,
                  authorId: "self",
                  author,
                  handle,
                  initials,
                  text: clean,
                  timestamp: time,
                },
              ],
            },
          };
        }),
      }));
    },
    [state.user]
  );

  const sendGift: AuvyntContextValue["sendGift"] = useCallback(
    ({ giftId, recipientName, recipientEmail, message }) => {
      const gift =
        DIGITAL_GIFTS.find((g) => g.id === giftId) ?? DIGITAL_GIFTS[0];
      const tx: GiftTransaction = {
        id: `tx-${Date.now()}`,
        giftId: gift.id,
        giftTitle: gift.title,
        occasion: gift.occasion,
        senderName: state.user?.name ?? "Auvynt Sender",
        recipientEmail,
        recipientName,
        message,
        amountUsd: gift.priceUsd + gift.serviceFeeUsd,
        status: "Delivered",
        createdAt: "Dec 14, 2026",
        direction: "sent",
      };
      updateStore((prev) => ({
        ...prev,
        transactions: [tx, ...prev.transactions],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: `Gift Sent: ${gift.title}`,
            detail: `Delivered to ${recipientName} (${recipientEmail}).`,
            category: "gift",
            timeLabel: "Just now",
            read: false,
            href: "/gifting",
          },
          ...prev.notifications,
        ],
      }));
      return tx;
    },
    [state.user]
  );

  const claimGift = useCallback((transactionId: string) => {
    updateStore((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === transactionId ? { ...tx, status: "Claimed" } : tx
      ),
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: "Digital Gift Claimed",
          detail: "Your gift credit is now available in your Auvynt account.",
          category: "gift",
          timeLabel: "Just now",
          read: false,
          href: "/gifting",
        },
        ...prev.notifications,
      ],
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    updateStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    updateStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <MotionConfig reducedMotion="user">
      <AuvyntContext.Provider
        value={{
          ...state,
          gifts: DIGITAL_GIFTS,
          unreadCount,
          authModal,
          searchOpen,
          setSearchOpen,
          openAuthModal,
          closeAuthModal,
          signIn,
          signOut,
          updateProfile,
          updateAudioSettings,
          switchRole,
          toggleRsvp,
          createEvent,
          cancelEvent,
          createRoom,
          toggleRoomPlay,
          seekRoom,
          toggleParticipantControl,
          toggleParticipantMic,
          toggleParticipantCam,
          toggleParticipantSpeaking,
          sendRoomMessage,
          sendPrivateMessage,
          sendGift,
          claimGift,
          markNotificationRead,
          markAllNotificationsRead,
        }}
      >
        {children}
      </AuvyntContext.Provider>
    </MotionConfig>
  );
}

export function useAuvynt() {
  const ctx = useContext(AuvyntContext);
  if (!ctx) {
    throw new Error("useAuvynt must be used inside <AuvyntProvider>");
  }
  return ctx;
}
