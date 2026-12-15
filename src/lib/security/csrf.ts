import type { NextRequest } from "next/server";
import crypto from "node:crypto";
import { signValue, verifySignedValue, generateToken } from "@/lib/security/crypto";

export const CSRF_COOKIE_NAME = "oneblock_csrf";
export const CSRF_HEADER_NAME = "x-csrf-token";

export function isHttpsRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto) return forwardedProto === "https";
  return request.nextUrl.protocol === "https:";
}

export function getCsrfSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return `${secret}:csrf`;
  }
  // Ephemeral fallback strictly for non-admin CSRF or unconfigured environments.
  return crypto.createHash("sha256").update(process.cwd()).digest("hex");
}

export function createCsrfTokenPair(): { rawToken: string; signedCookie: string } {
  const rawToken = generateToken(24);
  const signedCookie = signValue(rawToken, getCsrfSecret());
  return { rawToken, signedCookie };
}

export function verifySameOrigin(request: NextRequest): boolean {
  const allowedHosts = new Set<string>();
  const xfh = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = request.headers.get("host")?.trim();
  if (xfh) allowedHosts.add(xfh);
  if (host) allowedHosts.add(host);
  if (allowedHosts.size === 0) return false;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (!allowedHosts.has(originHost)) return false;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (!origin && referer) {
    try {
      const refererHost = new URL(referer).host;
      if (!allowedHosts.has(refererHost)) return false;
    } catch {
      return false;
    }
  }

  return true;
}

export function verifyCsrfRequest(request: NextRequest): boolean {
  if (!verifySameOrigin(request)) {
    return false;
  }
  const cookieVal = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  const headerVal = request.headers.get(CSRF_HEADER_NAME);
  if (!cookieVal || !headerVal) {
    return false;
  }
  const verifiedCookieToken = verifySignedValue(cookieVal, getCsrfSecret());
  if (!verifiedCookieToken) {
    return false;
  }
  try {
    const a = Buffer.from(verifiedCookieToken, "utf8");
    const b = Buffer.from(headerVal, "utf8");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
