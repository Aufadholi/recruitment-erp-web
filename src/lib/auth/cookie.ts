import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

export const AUTH_COOKIE_NAME = "erp_access_token";
export const REFRESH_COOKIE_NAME = "erp_refresh_token";

export function buildAuthCookieOptions(
  expiredAt?: string
): Partial<ResponseCookie> {
  const expires = expiredAt ? new Date(expiredAt) : undefined;
  const isValidDate = expires && !isNaN(expires.getTime());

  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(isValidDate ? { expires } : { maxAge: 60 * 60 }),
  };
}

export function buildRefreshCookieOptions(
  maxAge?: number,
  expires?: Date
): Partial<ResponseCookie> {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(maxAge !== undefined
      ? { maxAge }
      : expires
        ? { expires }
        : { maxAge: 60 * 60 * 24 * 7 }),
  };
}

export function extractUpstreamCookie(
  upstream: Response,
  cookieName: string
): { value: string; maxAge?: number; expires?: Date } | null {
  const setCookies =
    typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : upstream.headers.get("set-cookie")
        ? [upstream.headers.get("set-cookie")!]
        : [];

  for (const header of setCookies) {
    const parts = header.split(";").map((p) => p.trim());
    const [nameVal, ...attrs] = parts;
    if (!nameVal) continue;

    const eqIdx = nameVal.indexOf("=");
    if (eqIdx === -1) continue;

    const name = nameVal.slice(0, eqIdx).trim();
    if (name !== cookieName) continue;

    const value = nameVal.slice(eqIdx + 1);
    let maxAge: number | undefined;
    let expires: Date | undefined;

    for (const attr of attrs) {
      const [k, v] = attr.split("=");
      const key = k?.trim().toLowerCase();
      if (key === "max-age" && v != null) {
        const parsed = Number.parseInt(v.trim(), 10);
        if (!Number.isNaN(parsed)) maxAge = parsed;
      } else if (key === "expires" && v != null) {
        const d = new Date(v.trim());
        if (!Number.isNaN(d.getTime())) expires = d;
      }
    }

    return { value, maxAge, expires };
  }

  return null;
}
