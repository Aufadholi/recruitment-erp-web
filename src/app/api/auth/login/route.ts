import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  buildAuthCookieOptions,
  buildRefreshCookieOptions,
  extractUpstreamCookie,
} from "@/lib/auth/cookie";
import type { components } from "@/lib/api/schema";

type LoginOutput = components["schemas"]["LoginOutputBody"];

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid JSON body" }, { status: 400 });
  }

  const upstream = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      "Content-type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = (await upstream.json().catch(() => null)) as
    LoginOutput | Record<string, unknown> | null;

  if (!upstream.ok || !data || !("access_token" in data)) {
    return NextResponse.json(
      data ?? { detail: "Gagal terhubung ke server autentikasi" },
      { status: upstream.status }
    );
  }

  const loginData = data as LoginOutput;
  const response = NextResponse.json({ user: loginData.user }, { status: 200 });

  response.cookies.set(
    AUTH_COOKIE_NAME,
    loginData.access_token,
    buildAuthCookieOptions(loginData.expires_at)
  );

  const refreshCookie = extractUpstreamCookie(
    upstream,
    REFRESH_COOKIE_NAME
  );
  if (refreshCookie){
    response.cookies.set(
      REFRESH_COOKIE_NAME,
      refreshCookie.value,
      buildRefreshCookieOptions(refreshCookie.maxAge, refreshCookie.expires)
    );
  }

  return response;
}
