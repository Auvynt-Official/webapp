export interface AuvyntAudioSettings {
  autoDuckOnSpeech: boolean;
  duckTargetPercent: number;
}

export interface AuvyntUser {
  id: string;
  name: string;
  email: string;
  handle: string;
  avatarInitials: string;
  bio: string;
  verified: boolean;
  notificationsEnabled: boolean;
  emailReminders: boolean;
  publicProfile: boolean;
}

export type EventFormat = "Online" | "In-Person" | "eCinema" | "Hybrid";
export type EventCategory = "EVENT" | "MEETING" | "DEBATE";

export interface AuvyntEvent {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: EventCategory;
  badgeLabel: string;
  badgeTone: "green" | "neutral";
  format?: EventFormat;
  dateLabel: string;
  timeLabel: string;
  isoDate: string;
  location?: string;
  joinUrl?: string;
  organizer?: string;
  organizerHandle?: string;
  capacity?: number;
  coverImage?: string;
  status: "published" | "draft" | "cancelled";
}

export interface WatchRoomMessage {
  id: string;
  authorId: string;
  author: string;
  handle: string;
  initials: string;
  text: string;
  timestamp: string;
}

export interface RoomParticipant {
  id: string;
  name: string;
  handle: string;
  initials: string;
  role: "Host" | "Participant";
  canControlPlayback: boolean;
  micEnabled: boolean;
  camEnabled: boolean;
  isSpeaking: boolean;
}

export type RoomContentType = "movie" | "game";

export interface WatchRoom {
  id: string;
  title: string;
  contentType: RoomContentType;
  gameGenre?: string;
  gameMode?: string;
  hostName: string;
  hostHandle: string;
  sourceLabel: string;
  access: "Public" | "Invite Link";
  viewerCount: number;
  isLive: boolean;
  isPlaying: boolean;
  progressSeconds: number;
  durationSeconds: number;
  posterImage: string;
  participants: RoomParticipant[];
  messages: WatchRoomMessage[];
  privateChats: Record<string, WatchRoomMessage[]>;
}

export type GiftOccasion = "Birthdays" | "Holidays" | "Achievements" | "Celebrations" | "Appreciation";

export interface DigitalGift {
  id: string;
  title: string;
  occasion: GiftOccasion;
  priceUsd: number;
  serviceFeeUsd: number;
  description: string;
  perkSummary: string;
  accentLabel: string;
}

export interface GiftTransaction {
  id: string;
  giftId: string;
  giftTitle: string;
  occasion: GiftOccasion;
  senderName: string;
  recipientEmail: string;
  recipientName: string;
  message: string;
  amountUsd: number;
  status: "Sent" | "Delivered" | "Claimed";
  createdAt: string;
  direction: "sent" | "received";
}

export interface AuvyntNotification {
  id: string;
  title: string;
  detail: string;
  category: "event" | "ecinema" | "gift" | "account";
  timeLabel: string;
  read: boolean;
  href?: string;
}

export const DEFAULT_AUDIO_SETTINGS: AuvyntAudioSettings = {
  autoDuckOnSpeech: true,
  duckTargetPercent: 25,
};
