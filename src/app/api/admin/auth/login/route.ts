import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
  loginAdminWithPassword,
} from "@/lib/security/admin-auth";
import {
  CSRF_COOKIE_NAME,
  createCsrfTokenPair,
  isHttpsRequest,
  verifySameOrigin,
} from "@/lib/security/csrf";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Cross-origin login requests are blocked." },
      { status: 403 },
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (typeof body.password !== "string" || body.password.length === 0) {
    return NextResponse.json(
      { error: "Admin password is required." },
      { status: 400 },
    );
  }

  const result = await loginAdminWithPassword({
    password: body.password,
    ipHeader:
      request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip"),
    userAgent: request.headers.get("user-agent"),
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, retryAfterSeconds: result.retryAfterSeconds },
      {
        status: result.status,
        headers: result.retryAfterSeconds
          ? { "Retry-After": String(result.retryAfterSeconds) }
          : undefined,
      },
    );
  }

  const { rawToken, signedCookie } = createCsrfTokenPair();
  const res = NextResponse.json({
    ok: true,
    session: result.session,
    csrfToken: rawToken,
  });

  const secureCookie = isHttpsRequest(request);

  res.cookies.set(ADMIN_SESSION_COOKIE, result.cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookie,
    path: "/",
    maxAge: Math.floor(SESSION_MAX_AGE_MS / 1000),
  });

  res.cookies.set(CSRF_COOKIE_NAME, signedCookie, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookie,
    path: "/",
    maxAge: Math.floor(SESSION_MAX_AGE_MS / 1000),
  });

  return res;
}
