import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { components } from "@/lib/api/schema";
import {
  AUTH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  buildAuthCookieOptions,
  buildRefreshCookieOptions,
  extractUpstreamCookie,
  isSecureRequest,
} from "@/lib/auth/cookie";
import { getBackendUrl } from "@/lib/api/backend-url";

type LoginOutput = components["schemas"]["LoginOutputBody"];

const BACKEND_URL = getBackendUrl();
const secure = isSecureRequest();

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (!refreshToken) {
    const res = NextResponse.json(
      { detail: "Refresh token tidak ditemukan" },
      { status: 401 }
    );
    res.cookies.delete(AUTH_COOKIE_NAME);
    return res;
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${BACKEND_URL}/api/v1/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Cookie: `${REFRESH_COOKIE_NAME}=${refreshToken}`,
      },
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { detail: "Gagal terhubung ke server autentikasi" },
      { status: 502 }
    );
  }

  const data = (await upstream.json().catch(() => null)) as
    LoginOutput | Record<string, unknown> | null;

  if (!upstream.ok || !data || !("access_token" in data)) {
    const res = NextResponse.json(
      data ?? { detail: "Sesi berakhir, silakan login ulang" },
      { status: upstream.ok ? 401 : upstream.status }
    );
    res.cookies.delete(AUTH_COOKIE_NAME);
    res.cookies.delete(REFRESH_COOKIE_NAME);
    return res;
  }

  const loginData = data as LoginOutput;
  const response = NextResponse.json({ user: loginData.user }, { status: 200 });

  response.cookies.set(
    AUTH_COOKIE_NAME,
    loginData.access_token,
    buildAuthCookieOptions(loginData.expires_at, secure)
  );

  const rotatedRefresh = extractUpstreamCookie(upstream, REFRESH_COOKIE_NAME);
  if (rotatedRefresh) {
    response.cookies.set(
      REFRESH_COOKIE_NAME,
      rotatedRefresh.value,
      buildRefreshCookieOptions(
        rotatedRefresh.maxAge,
        rotatedRefresh.expires,
        secure
      )
    );
  }

  return response;
}
