import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { authResponseSchema, loginSchema, registerSchema } from "@/lib/api/schemas";
import { rotateRefreshToken } from "@/lib/api/server-session";

const accessCookie = "auvynt_access";
const refreshCookie = "auvynt_refresh";
const errorResponse = (message: string, status = 400) => NextResponse.json({ message }, { status });

export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return errorResponse("API_BASE_URL is not configured.", 503);
  let input: unknown;
  try { input = await request.json(); } catch { return errorResponse("Invalid JSON request body."); }

  if (action === "login" || action === "register") {
    const schema = action === "login" ? loginSchema : registerSchema;
    const parsed = schema.safeParse(input);
    if (!parsed.success) return NextResponse.json({ message: parsed.error.issues.map((issue) => issue.message) }, { status: 400 });
    try {
      const upstream = await fetch(`${baseUrl.replace(/\/$/, "")}/auth/${action}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data), cache: "no-store", signal: AbortSignal.timeout(20_000),
      });
      if (!upstream.ok) return new NextResponse(upstream.body, { status: upstream.status, headers: { "Content-Type": "application/json" } });
      const auth = authResponseSchema.safeParse(await upstream.json());
      if (!auth.success) return errorResponse("The backend returned an invalid authentication response.", 502);
      const response = NextResponse.json({ user: auth.data.user });
      response.cookies.set(accessCookie, auth.data.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: auth.data.expiresIn });
      response.cookies.set(refreshCookie, auth.data.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
      return response;
    } catch { return errorResponse("Could not reach the backend API.", 502); }
  }

  if (action === "logout") {
    const store = await cookies();
    const refreshToken = store.get(refreshCookie)?.value;
    if (refreshToken) {
      try { await fetch(`${baseUrl.replace(/\/$/, "")}/auth/logout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken }), cache: "no-store", signal: AbortSignal.timeout(20_000) }); } catch { /* Local sign-out still clears credentials. */ }
    }
    const response = new NextResponse(null, { status: 204 });
    response.cookies.delete(accessCookie);
    response.cookies.delete(refreshCookie);
    return response;
  }

  return errorResponse("Unknown authentication action.", 404);
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action !== "session") return errorResponse("Unknown authentication action.", 404);
  const store = await cookies();
  const token = store.get(accessCookie)?.value;
  if (!token) return NextResponse.json(null);
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return errorResponse("API_BASE_URL is not configured.", 503);
  try {
    let activeToken = token;
    let upstream = await fetch(`${baseUrl.replace(/\/$/, "")}/users/me`, { headers: { Authorization: `Bearer ${activeToken}` }, cache: "no-store", signal: AbortSignal.timeout(20_000) });
    let rotated: { accessToken: string; refreshToken: string; expiresIn: number } | null = null;
    if (upstream.status === 401) {
      const refreshToken = store.get(refreshCookie)?.value;
      if (refreshToken) {
        const payload = await rotateRefreshToken(baseUrl, refreshToken);
        if (payload) {
          activeToken = payload.accessToken;
          rotated = payload;
          upstream = await fetch(`${baseUrl.replace(/\/$/, "")}/users/me`, { headers: { Authorization: `Bearer ${activeToken}` }, cache: "no-store", signal: AbortSignal.timeout(20_000) });
        }
      }
    }
    if (!upstream.ok) return new NextResponse(upstream.body, { status: upstream.status, headers: { "Content-Type": "application/json" } });
    const response = new NextResponse(upstream.body, { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
    if (rotated) {
      response.cookies.set(accessCookie, rotated.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: rotated.expiresIn });
      response.cookies.set(refreshCookie, rotated.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    }
    return response;
  } catch { return errorResponse("Could not reach the backend API.", 502); }
}
