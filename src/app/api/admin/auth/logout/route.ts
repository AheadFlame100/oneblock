import { NextResponse, type NextRequest } from "next/server";
import { recordActivityLog } from "@/lib/data/repository";
import {
  ADMIN_SESSION_COOKIE,
  revokeAdminSession,
  verifyAdminSessionCookie,
} from "@/lib/security/admin-auth";
import { verifyCsrfRequest, verifySameOrigin } from "@/lib/security/csrf";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const isBeacon = request.nextUrl.searchParams.get("beacon") === "1";
  if (!isBeacon && !verifyCsrfRequest(request)) {
    return NextResponse.json(
      { error: "Invalid CSRF token." },
      { status: 403 },
    );
  }

  const cookieVal = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionCookie(cookieVal);

  if (session) {
    await revokeAdminSession(session.id);
    await recordActivityLog({
      eventType: isBeacon ? "admin_logout_beacon" : "admin_logout",
      actorLabel: `Shared Admin Session (${session.id.slice(0, 8)})`,
      targetType: "auth",
      targetId: session.id,
      outcome: "success",
      summary: `Session revoked on ${session.deviceLabel}.`,
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_SESSION_COOKIE);
  return res;
}
