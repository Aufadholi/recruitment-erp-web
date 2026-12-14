import type {ResponseCookie} from "next/dist/compiled/@edge-runtime/cookies";

export const AUTH_COOKIE_NAME = "erp_access_token";

export function buildAuthCookieOptions(expiredAt?: string): Partial<ResponseCookie>{
    const expires = expiredAt ? new Date(expiredAt) : undefined;
    const isValidDate = expires && !isNaN(expires.getTime());

    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        ...(isValidDate ? {expires} : {maxAge: 60 * 60 * 24}), // 7 days
    };
}