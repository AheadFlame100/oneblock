import { NextResponse } from "next/server";
import {
  CSRF_COOKIE_NAME,
  createCsrfTokenPair,
} from "@/lib/security/csrf";

export async function GET() {
  const { rawToken, signedCookie } = createCsrfTokenPair();
  const res = NextResponse.json({ csrfToken: rawToken });
  res.cookies.set(CSRF_COOKIE_NAME, signedCookie, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 4,
  });
  return res;
}
