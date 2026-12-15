import { NextResponse, type NextRequest } from "next/server";
import {
  addFeedbackReply,
  deleteEntityById,
  recordActivityLog,
  updateFeedbackStatus,
} from "@/lib/data/repository";
import { requireAdminApi } from "@/lib/security/admin-route-guard";
import { sanitizeText } from "@/lib/security/crypto";
import type { FeedbackStatus } from "@/types/oneblock";

const VALID_STATUSES = new Set<FeedbackStatus>(["new", "reviewed", "resolved"]);

function redactEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "redacted";
  return `${local.slice(0, 2)}***@${domain}`;
}

export async function PATCH(request: NextRequest) {
  const guard = await requireAdminApi(request);
  if (!guard.ok) return guard.response;

  let body: {
    id?: unknown;
    status?: unknown;
    replyMessage?: unknown;
    recipientEmail?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const id = sanitizeText(body.id, 80);
  if (!id) {
    return NextResponse.json({ error: "Feedback ID is required." }, { status: 400 });
  }

  const actorLabel = `Shared Admin Session (${guard.session.id.slice(0, 8)})`;

  if (body.status !== undefined) {
    const status = sanitizeText(body.status, 20) as FeedbackStatus;
    if (!VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid feedback status." }, { status: 400 });
    }
    await updateFeedbackStatus(id, status);
    await recordActivityLog({
      eventType: "feedback_status_updated",
      actorLabel,
      targetType: "feedback",
      targetId: id,
      outcome: "success",
      summary: `Marked feedback ${id.slice(0, 8)} as ${status}.`,
    });
  }

  let createdReply = null;
  const replyMessage = sanitizeText(body.replyMessage, 2000);
  if (replyMessage) {
    const recipient = sanitizeText(body.recipientEmail, 160);
    const emailConfigured = Boolean(
      process.env.EMAIL_PROVIDER_API_KEY && process.env.EMAIL_FROM_ADDRESS,
    );

    // Honest email status: never claim an email was dispatched unless a real integration succeeded.
    const sentViaEmail = false;
    const deliveryNote = !recipient
      ? "Saved internal admin note (no sender email provided)."
      : emailConfigured
        ? "Email provider credentials detected, but automatic outbound adapter must be configured for your chosen email vendor. Saved internally without sending email."
        : "Email provider not configured; internal admin note saved without sending email.";

    createdReply = await addFeedbackReply({
      feedbackId: id,
      message: replyMessage,
      sentViaEmail,
      emailRecipientRedacted: recipient ? redactEmail(recipient) : null,
      deliveryNote,
    });

    await recordActivityLog({
      eventType: "feedback_reply_recorded",
      actorLabel,
      targetType: "feedback",
      targetId: id,
      outcome: "success",
      summary: `Recorded reply note on feedback ${id.slice(0, 8)} (sentViaEmail=${sentViaEmail}).`,
    });
  }

  return NextResponse.json({ ok: true, reply: createdReply });
}

export async function DELETE(request: NextRequest) {
  const guard = await requireAdminApi(request);
  if (!guard.ok) return guard.response;

  const id = sanitizeText(request.nextUrl.searchParams.get("id"), 80);
  if (!id) {
    return NextResponse.json({ error: "Feedback ID is required." }, { status: 400 });
  }

  await deleteEntityById("feedback", id);
  await recordActivityLog({
    eventType: "feedback_deleted",
    actorLabel: `Shared Admin Session (${guard.session.id.slice(0, 8)})`,
    targetType: "feedback",
    targetId: id,
    outcome: "success",
    summary: `Removed feedback entry ${id.slice(0, 8)}.`,
  });

  return NextResponse.json({ ok: true });
}
