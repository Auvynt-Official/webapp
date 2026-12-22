import { authResponseSchema, type AuthResponse } from "@/lib/api/schemas";

type AuthPayload = AuthResponse;
const refreshes = new Map<string, Promise<AuthPayload | null>>();

export function rotateRefreshToken(baseUrl: string, refreshToken: string): Promise<AuthPayload | null> {
  const inFlight = refreshes.get(refreshToken);
  if (inFlight) return inFlight;

  const request = fetch(`${baseUrl.replace(/\/$/, "")}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  }).then(async (response) => {
    if (!response.ok) return null;
    const parsed = authResponseSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  }).catch(() => null).finally(() => {
    refreshes.delete(refreshToken);
  });

  refreshes.set(refreshToken, request);
  return request;
}
