import { NextResponse, type NextRequest } from "next/server";
import {
  CSRF_COOKIE_NAME,
  createCsrfTokenPair,
  isHttpsRequest,
} from "@/lib/security/csrf";

export async function GET(request: NextRequest) {
  const { rawToken, signedCookie } = createCsrfTokenPair();
  const res = NextResponse.json({ csrfToken: rawToken });
  res.cookies.set(CSRF_COOKIE_NAME, signedCookie, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 60 * 60 * 4,
  });
  return res;
}
