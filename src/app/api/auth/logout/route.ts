import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, REFRESH_COOKIE_NAME } from "@/lib/auth/cookie";
import { cookies } from "next/headers";
import { getBackendUrl } from "@/lib/api/backend-url";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (refreshToken) {
    await fetch(`${getBackendUrl()}/api/v1/auth/logout`, {
      method: "POST",
      headers: {
        Cookie: `${REFRESH_COOKIE_NAME}=${refreshToken}`,
      },
      cache: "no-store",
    }).catch(() => null);
  }

  const response = NextResponse.json({ status: "success" }, { status: 200 });
  response.cookies.delete(AUTH_COOKIE_NAME);
  response.cookies.delete(REFRESH_COOKIE_NAME);
  return response;
}
