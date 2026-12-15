import { NextResponse, type NextRequest } from "next/server";
import {
  checkFeedbackRateLimit,
  createFeedbackSubmission,
} from "@/lib/data/repository";
import { sanitizeText, sha256Hex } from "@/lib/security/crypto";
import { verifySameOrigin } from "@/lib/security/csrf";
import type { FeedbackCategory } from "@/types/oneblock";

const ALLOWED_CATEGORIES = new Set<FeedbackCategory>([
  "suggestion",
  "correction_report",
  "general_feedback",
  "feature_request",
]);

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Cross-origin feedback submission is not permitted." },
      { status: 403 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot trap for automated spam bots.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";
  const ua = request.headers.get("user-agent") ?? "";
  const clientHash = sha256Hex(`feedback:${ip}:${ua.slice(0, 80)}`);

  const rateLimit = await checkFeedbackRateLimit(clientHash, 5, 10 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many feedback submissions. Please wait ${rateLimit.retryAfterSeconds} seconds before trying again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const senderName = sanitizeText(body.senderName, 100) || null;
  const rawEmail = sanitizeText(body.senderEmail, 160);
  if (rawEmail && !isValidEmail(rawEmail)) {
    return NextResponse.json(
      { error: "Please provide a valid email address or leave it blank." },
      { status: 400 },
    );
  }

  const category = sanitizeText(body.category, 40) as FeedbackCategory;
  if (!ALLOWED_CATEGORIES.has(category)) {
    return NextResponse.json(
      { error: "Please select a valid feedback category." },
      { status: 400 },
    );
  }

  const subject = sanitizeText(body.subject, 160);
  const message = sanitizeText(body.message, 3000);

  if (subject.length < 3) {
    return NextResponse.json(
      { error: "Subject must be at least 3 characters." },
      { status: 400 },
    );
  }
  if (message.length < 10) {
    return NextResponse.json(
      { error: "Message must be at least 10 characters." },
      { status: 400 },
    );
  }

  await createFeedbackSubmission({
    senderName,
    senderEmail: rawEmail || null,
    category,
    subject,
    message,
  });

  return NextResponse.json(
    { ok: true, message: "Feedback recorded privately for review." },
    { status: 201 },
  );
}
