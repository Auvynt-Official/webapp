import { z } from "zod";

export const uuidSchema = z.string().uuid();
export const emailSchema = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
export const passwordSchema = z.string().min(12).max(128);

export const userSchema = z.object({
  id: uuidSchema,
  email: emailSchema,
  username: z.string().min(3).max(30),
  fullName: z.string().min(1).max(120),
  avatarUrl: z.string().url().nullable().optional(),
  bio: z.string().max(500).nullable().optional(),
  emailVerified: z.boolean().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
});

export const authResponseSchema = z.object({
  user: userSchema,
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  tokenType: z.literal("Bearer"),
  expiresIn: z.number().int().positive(),
});
export type AuthResponse = z.infer<typeof authResponseSchema>;

export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) }).strict();
export const registerSchema = z.object({
  email: emailSchema,
  username: z.string().trim().regex(/^[A-Za-z0-9_]{3,30}$/, "Use 3 to 30 letters, numbers, or underscores.").transform((value) => value.toLowerCase()),
  password: passwordSchema,
  fullName: z.string().trim().min(1),
}).strict();

export const profilePatchSchema = z.object({
  fullName: z.string().trim().min(1).max(120).optional(),
  bio: z.string().trim().min(1).max(500).optional(),
  avatarUrl: z.string().url().max(2048).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "Change at least one profile field.");

export const experienceTypeSchema = z.enum(["EVENT", "MEETING", "DEBATE"]);
export const visibilitySchema = z.enum(["PUBLIC", "PRIVATE", "UNLISTED"]);
export const experienceStatusSchema = z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "ARCHIVED"]);

export const experienceSchema = z.object({
  id: uuidSchema,
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  type: experienceTypeSchema,
  visibility: visibilitySchema,
  status: experienceStatusSchema,
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  location: z.string().nullable().optional(),
  capacity: z.number().int().positive().nullable().optional(),
  organizationId: uuidSchema.nullable().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
}).passthrough();

export const experiencePageSchema = z.object({
  items: z.array(experienceSchema),
  nextCursor: uuidSchema.nullable(),
});

export const createExperienceSchema = z.object({
  title: z.string().trim().min(1),
  slug: z.string().trim().min(1),
  description: z.string().trim().min(1),
  type: experienceTypeSchema,
  visibility: visibilitySchema.optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  location: z.string().trim().min(1).optional(),
  capacity: z.number().int().positive().optional(),
  organizationId: uuidSchema.optional(),
}).strict().refine((value) => new Date(value.endsAt) > new Date(value.startsAt), {
  message: "End time must be after start time.", path: ["endsAt"],
});

export const notificationSchema = z.object({
  id: uuidSchema,
  recipientId: uuidSchema,
  type: z.string(),
  title: z.string(),
  body: z.string(),
  referenceType: z.string().optional(),
  referenceId: uuidSchema.optional(),
  readAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});
export const notificationListSchema = z.array(notificationSchema);

export const giftSchema = z.object({ id: uuidSchema, name: z.string(), description: z.string().optional(), imageUrl: z.string().url().optional(), isActive: z.boolean().optional() }).passthrough();
export const giftListSchema = z.array(giftSchema);
export const actionResponseSchema = z.object({}).passthrough();
export const cinemaRoomSchema = z.object({
  id: uuidSchema,
  experienceId: uuidSchema,
  name: z.string(),
  hostId: uuidSchema,
  status: z.enum(["WAITING", "LIVE", "ENDED"]),
  playbackPosition: z.number().nonnegative(),
  isPlaying: z.boolean(),
  playbackUpdatedAt: z.string().datetime().nullable().optional(),
  createdAt: z.string().datetime(),
}).passthrough();

export const apiErrorSchema = z.object({
  statusCode: z.number().optional(),
  message: z.union([z.string(), z.array(z.string())]).optional(),
  error: z.string().optional(),
});

export type ApiUser = z.infer<typeof userSchema>;
export type ApiExperience = z.infer<typeof experienceSchema>;
export type ApiNotification = z.infer<typeof notificationSchema>;
export type ApiGift = z.infer<typeof giftSchema>;
