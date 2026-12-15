import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
  changeAdminPassword,
} from "@/lib/security/admin-auth";
import { requireAdminApi } from "@/lib/security/admin-route-guard";
import { isHttpsRequest } from "@/lib/security/csrf";

export async function POST(request: NextRequest) {
  const guard = await requireAdminApi(request);
  if (!guard.ok) return guard.response;

  let body: {
    currentPassword?: unknown;
    newPassword?: unknown;
    confirmPassword?: unknown;
  };
  try {
    body = (await request.json()) as {
      currentPassword?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (
    typeof body.currentPassword !== "string" ||
    typeof body.newPassword !== "string" ||
    typeof body.confirmPassword !== "string"
  ) {
    return NextResponse.json(
      { error: "All password fields are required." },
      { status: 400 },
    );
  }

  const result = await changeAdminPassword({
    currentPassword: body.currentPassword,
    newPassword: body.newPassword,
    confirmPassword: body.confirmPassword,
    currentSessionId: guard.session.id,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const res = NextResponse.json({
    ok: true,
    revokedCount: result.revokedCount,
    persistenceNote: result.persistenceNote,
    session: result.rotatedSession.session,
  });

  res.cookies.set(ADMIN_SESSION_COOKIE, result.rotatedSession.cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: Math.floor(SESSION_MAX_AGE_MS / 1000),
  });

  return res;
}
