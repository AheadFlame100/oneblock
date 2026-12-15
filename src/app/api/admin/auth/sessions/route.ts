import { NextResponse, type NextRequest } from "next/server";
import { recordActivityLog } from "@/lib/data/repository";
import {
  listActiveAdminSessions,
  revokeAdminSession,
  revokeOtherAdminSessions,
} from "@/lib/security/admin-auth";
import { requireAdminApi } from "@/lib/security/admin-route-guard";
import { sanitizeText } from "@/lib/security/crypto";

export async function GET(request: NextRequest) {
  const guard = await requireAdminApi(request, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const sessions = await listActiveAdminSessions(guard.session.id);
  return NextResponse.json({ sessions });
}

export async function DELETE(request: NextRequest) {
  const guard = await requireAdminApi(request);
  if (!guard.ok) return guard.response;

  const mode = sanitizeText(request.nextUrl.searchParams.get("mode") ?? "", 30);
  const targetId = sanitizeText(request.nextUrl.searchParams.get("id") ?? "", 80);

  if (mode === "others") {
    const count = await revokeOtherAdminSessions(guard.session.id);
    await recordActivityLog({
      eventType: "admin_sessions_revoked_others",
      actorLabel: `Shared Admin Session (${guard.session.id.slice(0, 8)})`,
      targetType: "auth",
      outcome: "success",
      summary: `Revoked ${count} other active session(s).`,
    });
    return NextResponse.json({ ok: true, revokedCount: count });
  }

  if (!targetId) {
    return NextResponse.json(
      { error: "Session ID is required." },
      { status: 400 },
    );
  }

  await revokeAdminSession(targetId);
  await recordActivityLog({
    eventType: "admin_session_revoked",
    actorLabel: `Shared Admin Session (${guard.session.id.slice(0, 8)})`,
    targetType: "auth",
    targetId,
    outcome: "success",
    summary: `Revoked session ${targetId.slice(0, 8)}.`,
  });

  return NextResponse.json({ ok: true });
}
