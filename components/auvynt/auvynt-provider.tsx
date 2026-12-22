"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
  DigitalGift,
  GiftTransaction,
  RoomContentType,
  WatchRoom,
} from "@/lib/auvynt-data";
import { useApiStore, userToAuvyntUser, toAuvyntEvent, notificationToAuvynt } from "@/lib/api/store";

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
  gifts: DigitalGift[];
  unreadCount: number;
  authModal: AuthModalState;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  openAuthModal: (mode?: "signin" | "signup" | "reset") => void;
  closeAuthModal: () => void;
  signOut: () => void;
  updateProfile: (patch: Partial<AuvyntUser>) => void;
  updateAudioSettings: (patch: Partial<AuvyntAudioSettings>) => void;
  toggleRsvp: (eventId: string) => void;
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
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const STORAGE_KEY = "auvynt_state_v4";

const DEFAULT_STATE: PersistedState = {
  user: null,
  audioSettings: DEFAULT_AUDIO_SETTINGS,
  events: [],
  registeredEventIds: [],
  rooms: [],
  transactions: [],
  notifications: [],
};

let currentState: PersistedState = DEFAULT_STATE;
let hydratedFromStorage = false;
const listeners = new Set<() => void>();

function readInitialFromStorage(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  if (hydratedFromStorage) return currentState;
  hydratedFromStorage = true;
  try {
    window.localStorage.removeItem("auvynt_state_v3");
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
  const apiUser = useApiStore((store) => store.user);
  const apiExperiences = useApiStore((store) => store.experiences);
  const experiencesLoaded = useApiStore((store) => store.experiencesLoaded);
  const apiNotifications = useApiStore((store) => store.notifications);
  const hydrateApiSession = useApiStore((store) => store.hydrate);
  const loadExperiences = useApiStore((store) => store.loadExperiences);
  const loadApiNotifications = useApiStore((store) => store.loadNotifications);
  const [authModal, setAuthModal] = useState<AuthModalState>({
    open: false,
    mode: "signin",
  });
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    void hydrateApiSession();
    void loadExperiences();
  }, [hydrateApiSession, loadExperiences]);

  useEffect(() => {
    if (apiUser) void loadApiNotifications();
    else updateStore((prev) => ({ ...prev, notifications: [] }));
  }, [apiUser, loadApiNotifications]);

  useEffect(() => {
    updateStore((prev) => ({
      ...prev,
      user: apiUser ? userToAuvyntUser(apiUser) : null,
      notifications: apiNotifications.map(notificationToAuvynt),
      ...(experiencesLoaded ? { events: apiExperiences.map(toAuvyntEvent) } : {}),
      ...(experiencesLoaded ? { registeredEventIds: [] } : {}),
    }));
  }, [apiUser, apiExperiences, experiencesLoaded, apiNotifications]);

  const openAuthModal = useCallback(
    (mode: "signin" | "signup" | "reset" = "signin") => {
      setAuthModal({ open: true, mode });
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const signOut = useCallback(() => {
    void useApiStore.getState().logout();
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

  const toggleRsvp = useCallback(
    (eventId: string) => {
      if (!state.user) {
        openAuthModal("signin");
        return;
      }
      const wasRegistered = state.registeredEventIds.includes(eventId);
      void (async () => {
        try {
          if (wasRegistered) await useApiStore.getState().leaveExperience(eventId);
          else await useApiStore.getState().joinExperience(eventId);
          updateStore((prev) => ({
            ...prev,
            registeredEventIds: wasRegistered
              ? prev.registeredEventIds.filter((id) => id !== eventId)
              : [...new Set([...prev.registeredEventIds, eventId])],
          }));
        } catch (error) {
          useApiStore.setState({ error: error instanceof Error ? error.message : "Unable to update your registration." });
        }
      })();
    },
    [openAuthModal, state.user, state.registeredEventIds]
  );

  const cancelEvent = useCallback((eventId: string) => {
    void useApiStore.getState().cancelExperience(eventId).catch((error: unknown) => {
      useApiStore.setState({ error: error instanceof Error ? error.message : "Unable to cancel this experience." });
    });
  }, []);

  const createRoom: AuvyntContextValue["createRoom"] = useCallback(
    ({ title, contentType, gameGenre, sourceLabel, access }) => {
      const hostName = state.user?.name ?? "";
      const initials = state.user?.avatarInitials ?? "";
      const newRoom: WatchRoom = {
        id: `room-${Date.now().toString().slice(-5)}`,
        title,
        contentType,
        gameGenre: contentType === "game" ? gameGenre || undefined : undefined,
        gameMode: contentType === "game" ? "Live Interactive Session" : undefined,
        hostName,
        hostHandle: state.user?.handle ?? "",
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
            handle: state.user?.handle ?? "",
            initials,
            role: "Host",
            canControlPlayback: true,
            micEnabled: true,
            camEnabled: true,
            isSpeaking: false,
          },
        ],
        messages: [],
        privateChats: {},
      };
      updateStore((prev) => ({
        ...prev,
        rooms: [newRoom, ...prev.rooms],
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
          gifts: [],
          unreadCount,
          authModal,
          searchOpen,
          setSearchOpen,
          openAuthModal,
          closeAuthModal,
          signOut,
          updateProfile,
          updateAudioSettings,
          toggleRsvp,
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
