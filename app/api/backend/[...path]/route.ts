import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { rotateRefreshToken } from "@/lib/api/server-session";

const ACCESS_COOKIE = "auvynt_access";
const REFRESH_COOKIE = "auvynt_refresh";
const allowedMethods = new Set(["GET", "POST", "PATCH", "DELETE"]);

function apiBaseUrl() {
  const value = process.env.API_BASE_URL;
  if (!value) throw new Error("API_BASE_URL is not configured.");
  const url = new URL(value);
  if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw new Error("API_BASE_URL must use HTTPS outside localhost.");
  }
  return url.toString().replace(/\/$/, "");
}

async function forward(request: NextRequest) {
  if (!allowedMethods.has(request.method)) return NextResponse.json({ message: "Method not allowed." }, { status: 405 });
  const cookieStore = await cookies();
  let accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  const path = request.nextUrl.pathname.replace(/^\/api\/backend\/?/, "");
  if (!path || path.split("/").some((segment) => !/^[A-Za-z0-9_-]+$/.test(segment))) {
    return NextResponse.json({ message: "Invalid API path." }, { status: 400 });
  }
  let target: URL;
  const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer();
  const send = (token?: string) => fetch(target, {
    method: request.method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(request.headers.get("content-type") ? { "Content-Type": request.headers.get("content-type")! } : {}) },
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });

  let upstream: Response;
  try {
    target = new URL(`${apiBaseUrl()}/${path}`);
    target.search = request.nextUrl.search;
    upstream = await send(accessToken);
    if (upstream.status === 401 && refreshToken && !path.startsWith("auth/")) {
      const payload = await rotateRefreshToken(apiBaseUrl(), refreshToken);
      if (payload) {
        accessToken = payload.accessToken;
        upstream = await send(accessToken);
        const response = new NextResponse(upstream.body, { status: upstream.status, headers: upstream.headers });
        response.cookies.set(ACCESS_COOKIE, payload.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: payload.expiresIn });
        response.cookies.set(REFRESH_COOKIE, payload.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
        return response;
      }
      const response = new NextResponse(upstream.body, { status: upstream.status, headers: upstream.headers });
      response.cookies.delete(ACCESS_COOKIE);
      response.cookies.delete(REFRESH_COOKIE);
      return response;
    }
    return new NextResponse(upstream.body, { status: upstream.status, headers: upstream.headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Backend request failed.";
    const status = message.includes("not configured") ? 503 : 502;
    return NextResponse.json({ message }, { status });
  }
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
