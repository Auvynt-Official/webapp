import { z } from "zod";
import { apiErrorSchema } from "@/lib/api/schemas";

export class ApiClientError extends Error {
  constructor(message: string, readonly status: number, readonly details?: unknown) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function apiRequest<T>(path: string, schema: z.ZodType<T>, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/backend/${path.replace(/^\//, "")}`, {
    ...init,
    headers: { Accept: "application/json", ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    cache: "no-store",
  });
  if (response.status === 204) return undefined as T;
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(body);
    const message = parsed.success
      ? Array.isArray(parsed.data.message) ? parsed.data.message.join(" ") : parsed.data.message
      : undefined;
    throw new ApiClientError(message ?? `Request failed (${response.status}).`, response.status, body);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiClientError("The server returned an unexpected response.", 502, parsed.error.flatten());
  return parsed.data;
}

export const jsonBody = (value: unknown): string => JSON.stringify(value);
