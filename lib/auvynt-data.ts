export type UserRole = "guest" | "user" | "organizer" | "business" | "admin";

export interface AuvyntAudioSettings {
  autoDuckOnSpeech: boolean;
  duckTargetPercent: number;
}

export interface AuvyntUser {
  id: string;
  name: string;
  email: string;
  handle: string;
  role: UserRole;
  avatarInitials: string;
  bio: string;
  verified: boolean;
  notificationsEnabled: boolean;
  emailReminders: boolean;
  publicProfile: boolean;
}

export type EventFormat = "Online" | "In-Person" | "eCinema" | "Hybrid";
export type EventCategory =
  | "Live"
  | "eCinema"
  | "Special"
  | "Music"
  | "Design"
  | "Debates";

export interface AuvyntEvent {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: EventCategory;
  badgeLabel: string;
  badgeTone: "green" | "neutral";
  format: EventFormat;
  dateLabel: string;
  timeLabel: string;
  isoDate: string;
  location: string;
  joinUrl?: string;
  organizer: string;
  organizerHandle: string;
  capacity: number;
  attendingCount: number;
  attendingLabel: string;
  isFree: boolean;
  priceLabel: string;
  coverImage: string;
  featured: boolean;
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

export type GiftOccasion =
  | "Birthdays"
  | "Holidays"
  | "Achievements"
  | "Celebrations"
  | "Appreciation";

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

export const INITIAL_USER: AuvyntUser = {
  id: "usr-01",
  name: "Maya Lin",
  email: "maya.lin@auvynt.io",
  handle: "@mayalin",
  role: "organizer",
  avatarInitials: "ML",
  bio: "Curating live listening sessions, design debates, and weekend watch parties.",
  verified: true,
  notificationsEnabled: true,
  emailReminders: true,
  publicProfile: true,
};

export const INITIAL_EVENTS: AuvyntEvent[] = [
  {
    id: "evt-afterglow",
    slug: "the-afterglow-concert",
    title: "The Afterglow Concert",
    subtitle: "Immersive live stage performance broadcast worldwide.",
    description:
      "Experience The Afterglow live from London with spatial studio audio, synchronized audience reactions, and backstage Q&A for registered guests.",
    category: "Live",
    badgeLabel: "Live",
    badgeTone: "green",
    format: "Hybrid",
    dateLabel: "Sat, Dec 20",
    timeLabel: "8:00 PM",
    isoDate: "2026-12-20",
    location: "O2 Forum Kentish Town, London + Auvynt Live",
    joinUrl: "/ecinema/room/room-afterglow",
    organizer: "Afterglow Collective",
    organizerHandle: "@afterglow",
    capacity: 30000,
    attendingCount: 24000,
    attendingLabel: "24K attending",
    isFree: false,
    priceLabel: "$24",
    coverImage: "/images/event-afterglow.jpg",
    featured: true,
    status: "published",
  },
  {
    id: "evt-movie-night",
    slug: "movie-night-showcase",
    title: "Movie Night",
    subtitle: "Synchronized premiere screening with live room chat.",
    description:
      "Join thousands of cinema lovers for a curated late-night feature screening inside eCinema with real-time text chat and director commentary notes.",
    category: "eCinema",
    badgeLabel: "eCinema",
    badgeTone: "neutral",
    format: "eCinema",
    dateLabel: "Sat, Dec 20",
    timeLabel: "9:00 PM",
    isoDate: "2026-12-20",
    location: "Auvynt eCinema Room #01",
    joinUrl: "/ecinema/room/room-eclipse",
    organizer: "Nocturne Cinema Club",
    organizerHandle: "@nocturne",
    capacity: 15000,
    attendingCount: 12000,
    attendingLabel: "12K attending",
    isFree: true,
    priceLabel: "Free",
    coverImage: "/images/event-cinema.jpg",
    featured: true,
    status: "published",
  },
  {
    id: "evt-holiday-gifting",
    slug: "holiday-gifting-event",
    title: "Holiday Gifting Event",
    subtitle: "Seasonal digital gift drops, awards & community milestones.",
    description:
      "Celebrate the close of 2026 with limited-edition digital gift collections, community awards, and instant personalized gifting drops.",
    category: "Special",
    badgeLabel: "Special",
    badgeTone: "neutral",
    format: "Online",
    dateLabel: "Dec 18 – Dec 26",
    timeLabel: "All Day",
    isoDate: "2026-12-18",
    location: "Auvynt Gifting Pavilion",
    joinUrl: "/gifting",
    organizer: "Auvynt Studio",
    organizerHandle: "@auvynt",
    capacity: 12000,
    attendingCount: 8000,
    attendingLabel: "8K attending",
    isFree: true,
    priceLabel: "Free",
    coverImage: "/images/event-holiday.jpg",
    featured: true,
    status: "published",
  },
  {
    id: "evt-design-debate",
    slug: "spatial-interfaces-debate",
    title: "Spatial Interfaces Debate",
    subtitle: "A live Special Moment roundtable with industrial designers.",
    description:
      "Four product leads debate tactile hardware versus zero-chrome digital canvases in an interactive Special Moments salon.",
    category: "Debates",
    badgeLabel: "Special",
    badgeTone: "green",
    format: "Online",
    dateLabel: "Tue, Dec 22",
    timeLabel: "6:30 PM",
    isoDate: "2026-12-22",
    location: "Auvynt Special Moments Stage",
    joinUrl: "/ecinema/room/room-spatial",
    organizer: "Form & Function",
    organizerHandle: "@formfunction",
    capacity: 1200,
    attendingCount: 840,
    attendingLabel: "840 attending",
    isFree: true,
    priceLabel: "Free",
    coverImage: "/images/event-afterglow.jpg",
    featured: true,
    status: "published",
  },
  {
    id: "evt-tokyo-listening",
    slug: "midnight-vinyl-listening",
    title: "Midnight Listening Room",
    subtitle: "Intimate hi-fi ambient session in Shibuya & online.",
    description:
      "Curated analog ambient sets streamed cleanly to eCinema lounges alongside an intimate in-person listening gallery.",
    category: "Music",
    badgeLabel: "Live",
    badgeTone: "green",
    format: "In-Person",
    dateLabel: "Fri, Dec 25",
    timeLabel: "10:00 PM",
    isoDate: "2026-12-25",
    location: "Kissa Loft, Shibuya, Tokyo",
    organizer: "Kissa Sound",
    organizerHandle: "@kissasound",
    capacity: 120,
    attendingCount: 98,
    attendingLabel: "98 attending",
    isFree: false,
    priceLabel: "$18",
    coverImage: "/images/event-cinema.jpg",
    featured: true,
    status: "published",
  },
];

export const INITIAL_WATCH_ROOMS: WatchRoom[] = [
  {
    id: "room-eclipse",
    title: "Horizon Moon — Director's Cut Watch Party",
    contentType: "movie",
    hostName: "Julian Vance",
    hostHandle: "@julianv",
    sourceLabel: "Licensed Indie Showcase Stream",
    access: "Public",
    viewerCount: 24800,
    isLive: true,
    isPlaying: true,
    progressSeconds: 1840,
    durationSeconds: 5400,
    posterImage: "/images/ecinema-scene.jpg",
    participants: [
      {
        id: "self",
        name: "You (In Room)",
        handle: "@you",
        initials: "YO",
        role: "Participant",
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
        role: "Host",
        canControlPlayback: true,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
      {
        id: "p2",
        name: "Sora Takahashi",
        handle: "@sora",
        initials: "ST",
        role: "Participant",
        canControlPlayback: false,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
      {
        id: "p3",
        name: "Devon Brooks",
        handle: "@devon",
        initials: "DB",
        role: "Participant",
        canControlPlayback: false,
        micEnabled: false,
        camEnabled: false,
        isSpeaking: false,
      },
    ],
    messages: [
      {
        id: "m1",
        authorId: "p2",
        author: "Sora Takahashi",
        handle: "@sora",
        initials: "ST",
        text: "This is insane! 🔥",
        timestamp: "21:04",
      },
      {
        id: "m2",
        authorId: "p3",
        author: "Devon Brooks",
        handle: "@devon",
        initials: "DB",
        text: "W movie!",
        timestamp: "21:05",
      },
      {
        id: "m3",
        authorId: "p1",
        author: "Julian Vance",
        handle: "@julianv",
        initials: "JV",
        text: "Assigned playback seek to you too — jump back anytime.",
        timestamp: "21:06",
      },
    ],
    privateChats: {
      p1: [
        {
          id: "pm-1",
          authorId: "p1",
          author: "Julian Vance",
          handle: "@julianv",
          initials: "JV",
          text: "Hey! Glad you joined early. Let me know if the audio balance feels good.",
          timestamp: "21:03",
        },
      ],
      p2: [
        {
          id: "pm-2",
          authorId: "p2",
          author: "Sora Takahashi",
          handle: "@sora",
          initials: "ST",
          text: "The moon shot in this scene is unreal.",
          timestamp: "21:05",
        },
      ],
    },
  },
  {
    id: "room-apex-game",
    title: "Pulse Grid — Co-op Arcade Session",
    contentType: "game",
    gameGenre: "Precision Reflex",
    gameMode: "4-Player Co-op Stream",
    hostName: "Sora Takahashi",
    hostHandle: "@sora",
    sourceLabel: "Hosted Local Game Stream (60fps)",
    access: "Invite Link",
    viewerCount: 16,
    isLive: true,
    isPlaying: true,
    progressSeconds: 620,
    durationSeconds: 3600,
    posterImage: "/images/event-afterglow.jpg",
    participants: [
      {
        id: "self",
        name: "You (Player 2)",
        handle: "@you",
        initials: "YO",
        role: "Participant",
        canControlPlayback: true,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
      {
        id: "p2",
        name: "Sora Takahashi",
        handle: "@sora",
        initials: "ST",
        role: "Host",
        canControlPlayback: true,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
      {
        id: "p4",
        name: "Elena Rostova",
        handle: "@elena",
        initials: "ER",
        role: "Participant",
        canControlPlayback: false,
        micEnabled: true,
        camEnabled: false,
        isSpeaking: false,
      },
    ],
    messages: [
      {
        id: "gm1",
        authorId: "p2",
        author: "Sora Takahashi",
        handle: "@sora",
        initials: "ST",
        text: "Hosting live from my workstation — tap the targets in the stage to test co-op sync!",
        timestamp: "20:14",
      },
    ],
    privateChats: {
      p2: [
        {
          id: "gpm-1",
          authorId: "p2",
          author: "Sora Takahashi",
          handle: "@sora",
          initials: "ST",
          text: "Want next turn on controller?",
          timestamp: "20:15",
        },
      ],
    },
  },
  {
    id: "room-studio-reel",
    title: "Auvynt Winter Design Reel & Critique",
    contentType: "movie",
    hostName: "Julian Vance",
    hostHandle: "@julianv",
    sourceLabel: "Authorized Creator Showcase",
    access: "Invite Link",
    viewerCount: 42,
    isLive: false,
    isPlaying: false,
    progressSeconds: 410,
    durationSeconds: 2400,
    posterImage: "/images/event-cinema.jpg",
    participants: [
      {
        id: "self",
        name: "You (In Room)",
        handle: "@you",
        initials: "YO",
        role: "Participant",
        canControlPlayback: false,
        micEnabled: true,
        camEnabled: false,
        isSpeaking: false,
      },
      {
        id: "p1",
        name: "Julian Vance",
        handle: "@julianv",
        initials: "JV",
        role: "Host",
        canControlPlayback: true,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
    ],
    messages: [
      {
        id: "m5",
        authorId: "p1",
        author: "Julian Vance",
        handle: "@julianv",
        initials: "JV",
        text: "Welcome everyone — drop notes in chat as we scrub through.",
        timestamp: "19:15",
      },
    ],
    privateChats: {},
  },
  {
    id: "room-afterglow",
    title: "The Afterglow Concert — Live Broadcast Stage",
    contentType: "movie",
    hostName: "Afterglow Collective",
    hostHandle: "@afterglow",
    sourceLabel: "Official Live Concert Simulcast",
    access: "Public",
    viewerCount: 24000,
    isLive: true,
    isPlaying: true,
    progressSeconds: 2140,
    durationSeconds: 7200,
    posterImage: "/images/event-afterglow.jpg",
    participants: [
      {
        id: "self",
        name: "You (Audience)",
        handle: "@you",
        initials: "YO",
        role: "Participant",
        canControlPlayback: false,
        micEnabled: true,
        camEnabled: false,
        isSpeaking: false,
      },
      {
        id: "p-afterglow",
        name: "Afterglow Stage",
        handle: "@afterglow",
        initials: "AC",
        role: "Host",
        canControlPlayback: true,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
      {
        id: "p2",
        name: "Sora Takahashi",
        handle: "@sora",
        initials: "ST",
        role: "Participant",
        canControlPlayback: false,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
    ],
    messages: [
      {
        id: "ag-1",
        authorId: "p-afterglow",
        author: "Afterglow Stage",
        handle: "@afterglow",
        initials: "AC",
        text: "Welcome to the live London simulcast! Encore starts in 15 minutes.",
        timestamp: "20:05",
      },
    ],
    privateChats: {},
  },
  {
    id: "room-spatial",
    title: "Spatial Interfaces Debate — Live Roundtable",
    contentType: "movie",
    hostName: "Form & Function",
    hostHandle: "@formfunction",
    sourceLabel: "Special Moments Broadcast",
    access: "Public",
    viewerCount: 840,
    isLive: true,
    isPlaying: true,
    progressSeconds: 920,
    durationSeconds: 3600,
    posterImage: "/images/event-cinema.jpg",
    participants: [
      {
        id: "self",
        name: "You (Guest)",
        handle: "@you",
        initials: "YO",
        role: "Participant",
        canControlPlayback: false,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
      {
        id: "p-ff",
        name: "Elena Rostova",
        handle: "@elena",
        initials: "ER",
        role: "Host",
        canControlPlayback: true,
        micEnabled: true,
        camEnabled: true,
        isSpeaking: false,
      },
    ],
    messages: [
      {
        id: "sp-1",
        authorId: "p-ff",
        author: "Elena Rostova",
        handle: "@elena",
        initials: "ER",
        text: "Opening the floor for tactile vs zero-chrome arguments.",
        timestamp: "18:32",
      },
    ],
    privateChats: {},
  },
];

export const DIGITAL_GIFTS: DigitalGift[] = [
  {
    id: "gift-pass",
    title: "Auvynt Experience Pass",
    occasion: "Celebrations",
    priceUsd: 50,
    serviceFeeUsd: 0,
    description:
      "Redeemable toward any live concert, VIP eCinema room, or curated event listing on Auvynt.",
    perkSummary: "Zero expiration • Instant digital envelope",
    accentLabel: "Popular",
  },
  {
    id: "gift-cinema",
    title: "Private eCinema Suite",
    occasion: "Birthdays",
    priceUsd: 25,
    serviceFeeUsd: 0,
    description:
      "Gift a private synchronized screening suite for up to 25 friends with custom room theming.",
    perkSummary: "Includes custom invite link & host controls",
    accentLabel: "Birthday Pick",
  },
  {
    id: "gift-holiday-gold",
    title: "Winter Solace Collectible",
    occasion: "Holidays",
    priceUsd: 35,
    serviceFeeUsd: 0,
    description:
      "A limited-run 2026 holiday digital keepsake paired with priority access to Holiday Gifting Event drops.",
    perkSummary: "Limited December 2026 edition",
    accentLabel: "Limited",
  },
  {
    id: "gift-milestone",
    title: "Milestone Trophy Note",
    occasion: "Achievements",
    priceUsd: 40,
    serviceFeeUsd: 0,
    description:
      "Recognize a launch, graduation, or team milestone with a bespoke digital crest and gift credit.",
    perkSummary: "Custom dedication card included",
    accentLabel: "Milestone",
  },
  {
    id: "gift-gratitude",
    title: "Quiet Appreciation Token",
    occasion: "Appreciation",
    priceUsd: 15,
    serviceFeeUsd: 0,
    description:
      "A thoughtful, restrained digital thank-you note with coffee & listening-room credit.",
    perkSummary: "Delivered immediately via notification & email",
    accentLabel: "Everyday",
  },
];

export const INITIAL_TRANSACTIONS: GiftTransaction[] = [
  {
    id: "tx-101",
    giftId: "gift-holiday-gold",
    giftTitle: "Winter Solace Collectible",
    occasion: "Holidays",
    senderName: "Alex Rivera",
    recipientEmail: "maya.lin@auvynt.io",
    recipientName: "Maya Lin",
    message: "Cheers to an unforgettable year of creative launches!",
    amountUsd: 35,
    status: "Delivered",
    createdAt: "Dec 14, 2026",
    direction: "received",
  },
  {
    id: "tx-102",
    giftId: "gift-pass",
    giftTitle: "Auvynt Experience Pass",
    occasion: "Celebrations",
    senderName: "Maya Lin",
    recipientEmail: "sora@studio.jp",
    recipientName: "Sora Takahashi",
    message: "Save your front-row seat for The Afterglow Concert.",
    amountUsd: 50,
    status: "Claimed",
    createdAt: "Dec 12, 2026",
    direction: "sent",
  },
];

export const INITIAL_NOTIFICATIONS: AuvyntNotification[] = [
  {
    id: "notif-1",
    title: "You received a digital gift",
    detail:
      "Alex Rivera sent you the Winter Solace Collectible. Open Gifting to claim it.",
    category: "gift",
    timeLabel: "18m ago",
    read: false,
    href: "/gifting",
  },
  {
    id: "notif-2",
    title: "RSVP Confirmed: The Afterglow Concert",
    detail: "Your seat for Sat, Dec 20 at 8:00 PM is confirmed.",
    category: "event",
    timeLabel: "2h ago",
    read: false,
    href: "/events/the-afterglow-concert",
  },
  {
    id: "notif-3",
    title: "eCinema Room is live",
    detail: "Julian Vance started Horizon Moon — Director's Cut Watch Party.",
    category: "ecinema",
    timeLabel: "Yesterday",
    read: true,
    href: "/ecinema",
  },
];
