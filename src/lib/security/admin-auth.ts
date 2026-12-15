import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { mutateLocalStore, readLocalStore } from "@/lib/data/local-store";
import { recordActivityLog } from "@/lib/data/repository";
import {
  generateToken,
  hashPassword,
  isScryptHashFormat,
  sanitizeText,
  sha256Hex,
  signValue,
  verifyPassword,
  verifySignedValue,
} from "@/lib/security/crypto";
import {
  getSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/client";
import type { AdminSessionInfo } from "@/types/oneblock";

export const ADMIN_SESSION_COOKIE = "oneblock_admin_session";
export const SESSION_MAX_AGE_MS = 4 * 60 * 60 * 1000; // 4 hours absolute
export const SESSION_INACTIVITY_MS = 30 * 60 * 1000; // 30 minutes inactivity
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const GLOBAL_ATTEMPT_KEY = "global-shared-admin";

function normalizeEnvSecret(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^["']|["']$/g, "");
}

export function getAdminAuthDiagnostics(): {
  hasSessionSecret: boolean;
  hasPasswordHash: boolean;
  configured: boolean;
} {
  const secret = normalizeEnvSecret(process.env.ADMIN_SESSION_SECRET);
  const hash = normalizeEnvSecret(process.env.ADMIN_PASSWORD_HASH);
  const hasSessionSecret = secret.length >= 16;
  const hasPasswordHash = isScryptHashFormat(hash);
  return {
    hasSessionSecret,
    hasPasswordHash,
    configured: hasSessionSecret && hasPasswordHash,
  };
}

export function isAdminAuthConfigured(): boolean {
  return getAdminAuthDiagnostics().configured;
}

function getSessionSecret(): string {
  const secret = normalizeEnvSecret(process.env.ADMIN_SESSION_SECRET);
  if (secret.length < 16) {
    throw new Error("ADMIN_SESSION_SECRET is missing or too short.");
  }
  return secret;
}

async function getActivePasswordHash(): Promise<string | null> {
  if (isSupabaseAdminConfigured()) {
    try {
      const sb = getSupabaseAdminClient();
      const { data } = await sb
        .from("admin_credentials")
        .select("password_hash")
        .eq("id", "primary")
        .maybeSingle();
      if (data && typeof data.password_hash === "string" && isScryptHashFormat(data.password_hash)) {
        return data.password_hash.trim();
      }
    } catch {
      // Fall back to env hash if table has no override row yet.
    }
  } else {
    const local = readLocalStore();
    if (isScryptHashFormat(local.adminPasswordHashOverride)) {
      return (local.adminPasswordHashOverride as string).trim();
    }
  }

  const envHash = normalizeEnvSecret(process.env.ADMIN_PASSWORD_HASH);
  return isScryptHashFormat(envHash) ? envHash : null;
}

export function deriveDeviceLabel(userAgent: string | null): string {
  const ua = sanitizeText(userAgent ?? "", 220);
  if (!ua) return "Unknown browser device";

  let os = "Device";
  if (/iPhone|iPad/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Browser";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = "Chrome";
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = "Safari";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/curl|node/i.test(ua)) browser = "CLI/Test Client";

  return `${os} · ${browser}`;
}

export function deriveClientAttemptKey(
  ipHeader: string | null,
  userAgent: string | null,
): string {
  const ip = sanitizeText(ipHeader ?? "unknown", 100).split(",")[0]?.trim() || "unknown";
  const ua = sanitizeText(userAgent ?? "unknown", 200);
  return `client:${sha256Hex(`${ip}|${ua}`).slice(0, 32)}`;
}

export async function getLockoutStatus(
  clientKey: string,
  nowMs = Date.now(),
): Promise<{
  locked: boolean;
  retryAfterSeconds: number;
  consecutiveFailures: number;
}> {
  const keys = [GLOBAL_ATTEMPT_KEY, clientKey];

  if (isSupabaseAdminConfigured()) {
    try {
      const sb = getSupabaseAdminClient();
      const { data } = await sb
        .from("admin_login_attempts")
        .select("*")
        .in("key", keys);

      let maxFailures = 0;
      let latestLockedUntil = 0;
      for (const row of data ?? []) {
        const failures = Number(row.consecutive_failures ?? 0);
        const lockMs = row.locked_until ? Date.parse(String(row.locked_until)) : 0;
        if (lockMs > nowMs) {
          latestLockedUntil = Math.max(latestLockedUntil, lockMs);
        }
        maxFailures = Math.max(maxFailures, failures);
      }

      if (latestLockedUntil > nowMs) {
        return {
          locked: true,
          retryAfterSeconds: Math.max(1, Math.ceil((latestLockedUntil - nowMs) / 1000)),
          consecutiveFailures: maxFailures,
        };
      }
      return { locked: false, retryAfterSeconds: 0, consecutiveFailures: maxFailures };
    } catch {
      // Fallback to local store
    }
  }

  const state = readLocalStore();
  let maxFailures = 0;
  let latestLockedUntil = 0;
  for (const key of keys) {
    const bucket = state.adminLoginAttempts.find((b) => b.key === key);
    if (!bucket) continue;
    const lockMs = bucket.lockedUntil ? Date.parse(bucket.lockedUntil) : 0;
    if (lockMs > nowMs) {
      latestLockedUntil = Math.max(latestLockedUntil, lockMs);
    }
    maxFailures = Math.max(maxFailures, bucket.consecutiveFailures);
  }
  if (latestLockedUntil > nowMs) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((latestLockedUntil - nowMs) / 1000)),
      consecutiveFailures: maxFailures,
    };
  }
  return { locked: false, retryAfterSeconds: 0, consecutiveFailures: maxFailures };
}

async function recordFailedLoginAttempt(
  clientKey: string,
  nowMs = Date.now(),
): Promise<{ locked: boolean; retryAfterSeconds: number; consecutiveFailures: number }> {
  const keys = [GLOBAL_ATTEMPT_KEY, clientKey];
  const nowIso = new Date(nowMs).toISOString();

  if (isSupabaseAdminConfigured()) {
    try {
      const sb = getSupabaseAdminClient();
      let maxFailures = 0;
      let lockedUntilMs = 0;

      for (const key of keys) {
        const { data: existing } = await sb
          .from("admin_login_attempts")
          .select("*")
          .eq("key", key)
          .maybeSingle();

        const prevLockMs = existing?.locked_until
          ? Date.parse(String(existing.locked_until))
          : 0;
        // If previous lockout already expired, reset counter cleanly before counting new streak.
        const prevFailures =
          prevLockMs > 0 && prevLockMs <= nowMs
            ? 0
            : Number(existing?.consecutive_failures ?? 0);
        const nextFailures = prevFailures + 1;
        const lockUntil =
          nextFailures >= MAX_FAILED_ATTEMPTS
            ? new Date(nowMs + LOCKOUT_DURATION_MS).toISOString()
            : null;

        await sb.from("admin_login_attempts").upsert({
          key,
          consecutive_failures: nextFailures,
          locked_until: lockUntil,
          updated_at: nowIso,
        });

        maxFailures = Math.max(maxFailures, nextFailures);
        if (lockUntil) {
          lockedUntilMs = Math.max(lockedUntilMs, nowMs + LOCKOUT_DURATION_MS);
        }
      }

      return {
        locked: lockedUntilMs > nowMs,
        retryAfterSeconds:
          lockedUntilMs > nowMs ? Math.ceil((lockedUntilMs - nowMs) / 1000) : 0,
        consecutiveFailures: maxFailures,
      };
    } catch {
      // Fallback
    }
  }

  return mutateLocalStore((state) => {
    let maxFailures = 0;
    let lockedUntilMs = 0;
    for (const key of keys) {
      let bucket = state.adminLoginAttempts.find((b) => b.key === key);
      if (!bucket) {
        bucket = {
          key,
          consecutiveFailures: 0,
          lockedUntil: null,
          updatedAt: nowIso,
        };
        state.adminLoginAttempts.push(bucket);
      }
      const prevLockMs = bucket.lockedUntil ? Date.parse(bucket.lockedUntil) : 0;
      if (prevLockMs > 0 && prevLockMs <= nowMs) {
        bucket.consecutiveFailures = 0;
        bucket.lockedUntil = null;
      }
      bucket.consecutiveFailures += 1;
      bucket.updatedAt = nowIso;
      if (bucket.consecutiveFailures >= MAX_FAILED_ATTEMPTS) {
        lockedUntilMs = nowMs + LOCKOUT_DURATION_MS;
        bucket.lockedUntil = new Date(lockedUntilMs).toISOString();
      }
      maxFailures = Math.max(maxFailures, bucket.consecutiveFailures);
    }

    return {
      locked: lockedUntilMs > nowMs,
      retryAfterSeconds:
        lockedUntilMs > nowMs ? Math.ceil((lockedUntilMs - nowMs) / 1000) : 0,
      consecutiveFailures: maxFailures,
    };
  });
}

async function clearLoginAttempts(clientKey: string): Promise<void> {
  const keys = [GLOBAL_ATTEMPT_KEY, clientKey];
  const nowIso = new Date().toISOString();

  if (isSupabaseAdminConfigured()) {
    try {
      const sb = getSupabaseAdminClient();
      await sb
        .from("admin_login_attempts")
        .update({
          consecutive_failures: 0,
          locked_until: null,
          updated_at: nowIso,
        })
        .in("key", keys);
      return;
    } catch {
      // fallback
    }
  }

  mutateLocalStore((state) => {
    for (const bucket of state.adminLoginAttempts) {
      if (keys.includes(bucket.key)) {
        bucket.consecutiveFailures = 0;
        bucket.lockedUntil = null;
        bucket.updatedAt = nowIso;
      }
    }
  });
}

async function createAdminSessionRecord(
  deviceLabel: string,
  nowMs = Date.now(),
): Promise<{ session: AdminSessionInfo; cookieValue: string }> {
  const sessionId = crypto.randomUUID();
  const rawSecretToken = generateToken(24);
  const tokenHash = sha256Hex(rawSecretToken);
  const createdAt = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + SESSION_MAX_AGE_MS).toISOString();
  const payload = `${sessionId}:${rawSecretToken}`;
  const cookieValue = signValue(payload, getSessionSecret());

  const session: AdminSessionInfo = {
    id: sessionId,
    deviceLabel,
    createdAt,
    lastActiveAt: createdAt,
    expiresAt,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("admin_sessions").insert({
      id: session.id,
      token_hash: tokenHash,
      device_label: session.deviceLabel,
      created_at: session.createdAt,
      last_active_at: session.lastActiveAt,
      expires_at: session.expiresAt,
    });
    if (error) {
      throw new Error(`Failed to persist session: ${error.message}`);
    }
  } else {
    mutateLocalStore((state) => {
      state.adminSessions.unshift({
        ...session,
        tokenHash,
      });
    });
  }

  return { session, cookieValue };
}

export async function loginAdminWithPassword(input: {
  password: string;
  ipHeader: string | null;
  userAgent: string | null;
  nowMs?: number;
}): Promise<
  | { ok: true; session: AdminSessionInfo; cookieValue: string }
  | { ok: false; status: number; error: string; retryAfterSeconds?: number }
> {
  const nowMs = input.nowMs ?? Date.now();
  if (!isAdminAuthConfigured()) {
    return {
      ok: false,
      status: 503,
      error:
        "Admin authentication is not configured. Set ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET in environment variables.",
    };
  }

  const clientKey = deriveClientAttemptKey(input.ipHeader, input.userAgent);
  const lockState = await getLockoutStatus(clientKey, nowMs);
  if (lockState.locked) {
    await recordActivityLog({
      eventType: "admin_login_blocked",
      actorLabel: "Unauthenticated Client",
      targetType: "auth",
      outcome: "denied",
      summary: "Login blocked due to active 15-minute lockout.",
    });
    return {
      ok: false,
      status: 429,
      error: `Too many failed attempts. Login locked for ${Math.ceil(lockState.retryAfterSeconds / 60)} minute(s).`,
      retryAfterSeconds: lockState.retryAfterSeconds,
    };
  }

  const activeHash = await getActivePasswordHash();
  if (!activeHash || !verifyPassword(input.password, activeHash)) {
    const updatedLock = await recordFailedLoginAttempt(clientKey, nowMs);
    await recordActivityLog({
      eventType: "admin_login_failed",
      actorLabel: "Unauthenticated Client",
      targetType: "auth",
      outcome: "denied",
      summary: `Invalid admin password attempt (${updatedLock.consecutiveFailures}/${MAX_FAILED_ATTEMPTS}).`,
    });

    if (updatedLock.locked) {
      return {
        ok: false,
        status: 429,
        error:
          "Maximum failed attempts reached (5/5). Admin login is locked for 15 minutes.",
        retryAfterSeconds: updatedLock.retryAfterSeconds,
      };
    }

    return {
      ok: false,
      status: 401,
      error: `Invalid admin password. ${MAX_FAILED_ATTEMPTS - updatedLock.consecutiveFailures} attempt(s) remaining before 15-minute lockout.`,
    };
  }

  await clearLoginAttempts(clientKey);
  const deviceLabel = deriveDeviceLabel(input.userAgent);
  const created = await createAdminSessionRecord(deviceLabel, nowMs);

  await recordActivityLog({
    eventType: "admin_login_success",
    actorLabel: `Shared Admin Session (${created.session.id.slice(0, 8)})`,
    targetType: "auth",
    targetId: created.session.id,
    outcome: "success",
    summary: `Authenticated on ${deviceLabel}.`,
  });

  return {
    ok: true,
    session: created.session,
    cookieValue: created.cookieValue,
  };
}

export async function verifyAdminSessionCookie(
  cookieVal: string | undefined,
  nowMs = Date.now(),
): Promise<AdminSessionInfo | null> {
  if (!cookieVal || !process.env.ADMIN_SESSION_SECRET) return null;
  let verified: string | null = null;
  try {
    verified = verifySignedValue(cookieVal, getSessionSecret());
  } catch {
    return null;
  }
  if (!verified) return null;

  const sepIdx = verified.indexOf(":");
  if (sepIdx <= 0) return null;
  const sessionId = verified.slice(0, sepIdx);
  const rawToken = verified.slice(sepIdx + 1);
  if (!sessionId || !rawToken) return null;

  const expectedHash = sha256Hex(rawToken);
  const nowIso = new Date(nowMs).toISOString();

  if (isSupabaseAdminConfigured()) {
    try {
      const sb = getSupabaseAdminClient();
      const { data: row } = await sb
        .from("admin_sessions")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();

      if (!row || typeof row.token_hash !== "string") return null;
      const a = Buffer.from(row.token_hash, "utf8");
      const b = Buffer.from(expectedHash, "utf8");
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

      const expiresMs = Date.parse(String(row.expires_at));
      const lastActiveMs = Date.parse(String(row.last_active_at));
      if (
        Number.isNaN(expiresMs) ||
        Number.isNaN(lastActiveMs) ||
        nowMs >= expiresMs ||
        nowMs - lastActiveMs > SESSION_INACTIVITY_MS
      ) {
        await sb.from("admin_sessions").delete().eq("id", sessionId);
        return null;
      }

      await sb
        .from("admin_sessions")
        .update({ last_active_at: nowIso })
        .eq("id", sessionId);

      return {
        id: String(row.id),
        deviceLabel: String(row.device_label),
        createdAt: String(row.created_at),
        lastActiveAt: nowIso,
        expiresAt: String(row.expires_at),
        isCurrent: true,
      };
    } catch {
      return null;
    }
  }

  return mutateLocalStore((state) => {
    const idx = state.adminSessions.findIndex((s) => s.id === sessionId);
    if (idx < 0) return null;
    const row = state.adminSessions[idx];

    const a = Buffer.from(row.tokenHash, "utf8");
    const b = Buffer.from(expectedHash, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const expiresMs = Date.parse(row.expiresAt);
    const lastActiveMs = Date.parse(row.lastActiveAt);
    if (
      Number.isNaN(expiresMs) ||
      Number.isNaN(lastActiveMs) ||
      nowMs >= expiresMs ||
      nowMs - lastActiveMs > SESSION_INACTIVITY_MS
    ) {
      state.adminSessions.splice(idx, 1);
      return null;
    }

    row.lastActiveAt = nowIso;
    return {
      id: row.id,
      deviceLabel: row.deviceLabel,
      createdAt: row.createdAt,
      lastActiveAt: nowIso,
      expiresAt: row.expiresAt,
      isCurrent: true,
    };
  });
}

export async function getActiveAdminSessionFromCookies(): Promise<AdminSessionInfo | null> {
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionCookie(cookieVal);
}

export async function listActiveAdminSessions(
  currentSessionId: string,
  nowMs = Date.now(),
): Promise<AdminSessionInfo[]> {
  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb
      .from("admin_sessions")
      .select("id, device_label, created_at, last_active_at, expires_at")
      .order("last_active_at", { ascending: false });

    const valid: AdminSessionInfo[] = [];
    for (const row of data ?? []) {
      const expiresMs = Date.parse(String(row.expires_at));
      const lastActiveMs = Date.parse(String(row.last_active_at));
      if (nowMs < expiresMs && nowMs - lastActiveMs <= SESSION_INACTIVITY_MS) {
        valid.push({
          id: String(row.id),
          deviceLabel: String(row.device_label),
          createdAt: String(row.created_at),
          lastActiveAt: String(row.last_active_at),
          expiresAt: String(row.expires_at),
          isCurrent: String(row.id) === currentSessionId,
        });
      }
    }
    return valid;
  }

  return mutateLocalStore((state) => {
    state.adminSessions = state.adminSessions.filter((s) => {
      const expiresMs = Date.parse(s.expiresAt);
      const lastActiveMs = Date.parse(s.lastActiveAt);
      return nowMs < expiresMs && nowMs - lastActiveMs <= SESSION_INACTIVITY_MS;
    });
    return state.adminSessions.map((s) => ({
      id: s.id,
      deviceLabel: s.deviceLabel,
      createdAt: s.createdAt,
      lastActiveAt: s.lastActiveAt,
      expiresAt: s.expiresAt,
      isCurrent: s.id === currentSessionId,
    }));
  });
}

export async function revokeAdminSession(sessionId: string): Promise<void> {
  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from("admin_sessions").delete().eq("id", sessionId);
    return;
  }

  mutateLocalStore((state) => {
    state.adminSessions = state.adminSessions.filter((s) => s.id !== sessionId);
  });
}

export async function revokeOtherAdminSessions(
  keepSessionId: string,
): Promise<number> {
  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data } = await sb
      .from("admin_sessions")
      .delete()
      .neq("id", keepSessionId)
      .select("id");
    return data?.length ?? 0;
  }

  return mutateLocalStore((state) => {
    const before = state.adminSessions.length;
    state.adminSessions = state.adminSessions.filter(
      (s) => s.id === keepSessionId,
    );
    return before - state.adminSessions.length;
  });
}

export async function changeAdminPassword(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  currentSessionId: string;
}): Promise<
  | {
      ok: true;
      revokedCount: number;
      rotatedSession: { session: AdminSessionInfo; cookieValue: string };
      persistenceNote: string;
    }
  | { ok: false; status: number; error: string }
> {
  if (input.newPassword !== input.confirmPassword) {
    return { ok: false, status: 400, error: "New password and confirmation do not match." };
  }
  if (input.newPassword.length < 12) {
    return {
      ok: false,
      status: 400,
      error: "New admin password must be at least 12 characters long.",
    };
  }

  const activeHash = await getActivePasswordHash();
  if (!activeHash || !verifyPassword(input.currentPassword, activeHash)) {
    await recordActivityLog({
      eventType: "admin_password_change_denied",
      actorLabel: `Shared Admin Session (${input.currentSessionId.slice(0, 8)})`,
      targetType: "auth",
      outcome: "denied",
      summary: "Password change rejected because current password did not match.",
    });
    return { ok: false, status: 401, error: "Current password is incorrect." };
  }

  const newHash = hashPassword(input.newPassword);
  const nowIso = new Date().toISOString();
  let persistenceNote =
    "Password hash updated in local preview store. For production deployments, also update ADMIN_PASSWORD_HASH in Vercel environment variables.";

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("admin_credentials").upsert({
      id: "primary",
      password_hash: newHash,
      updated_at: nowIso,
    });
    if (error) {
      return {
        ok: false,
        status: 500,
        error: `Failed to store updated password hash: ${error.message}`,
      };
    }
    persistenceNote =
      "Password hash persisted in Supabase admin_credentials. Other active sessions were revoked and your current session was rotated.";
  } else {
    mutateLocalStore((state) => {
      state.adminPasswordHashOverride = newHash;
    });
  }

  // Rotate current session and revoke all other device sessions.
  let userAgent: string | null = null;
  try {
    const h = await headers();
    userAgent = h.get("user-agent");
  } catch {
    userAgent = null;
  }
  const deviceLabel = deriveDeviceLabel(userAgent);
  const rotatedSession = await createAdminSessionRecord(deviceLabel);
  const revokedCount = await revokeOtherAdminSessions(rotatedSession.session.id);

  await recordActivityLog({
    eventType: "admin_password_changed",
    actorLabel: `Shared Admin Session (${rotatedSession.session.id.slice(0, 8)})`,
    targetType: "auth",
    outcome: "success",
    summary: `Admin password rotated; revoked ${revokedCount} prior session(s).`,
  });

  return {
    ok: true,
    revokedCount,
    rotatedSession,
    persistenceNote,
  };
}
