import {NextResponse} from "next/server";
import {AUTH_COOKIE_NAME, buildAuthCookieOptions} from "@/src/lib/auth/cookie";

export async function POST(){
    const response = NextResponse.json(
        {status: "success"},
        {status: 200}
    )
    response.cookies.delete(AUTH_COOKIE_NAME);
    return response;
}