import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  checkFeedbackRateLimit,
  getPublicSiteData,
  searchPublicContent,
  upsertNotice,
} from "@/lib/data/repository";
import {
  LOCKOUT_DURATION_MS,
  SESSION_INACTIVITY_MS,
  SESSION_MAX_AGE_MS,
  changeAdminPassword,
  listActiveAdminSessions,
  loginAdminWithPassword,
  revokeAdminSession,
  verifyAdminSessionCookie,
} from "@/lib/security/admin-auth";
import {
  hashPassword,
  isSafeAssetUrl,
  isSafeHttpUrl,
  sanitizeText,
  signValue,
  verifyPassword,
  verifySignedValue,
} from "@/lib/security/crypto";
import { validateUploadBuffer } from "@/lib/security/uploads";

test("password hashing and verification use salted scrypt", () => {
  const pw = "StrongBSCE1A!Secret2026";
  const h1 = hashPassword(pw);
  const h2 = hashPassword(pw);
  assert.ok(h1.startsWith("scrypt$"));
  assert.notEqual(h1, h2);
  assert.equal(verifyPassword(pw, h1), true);
  assert.equal(verifyPassword("wrong-password", h1), false);
  assert.equal(verifyPassword(pw, "plain-text"), false);
});

test("signed token verification detects tampering", () => {
  const secret = "test-session-secret-at-least-32-chars";
  const signed = signValue("session-123:abc", secret);
  assert.equal(verifySignedValue(signed, secret), "session-123:abc");
  assert.equal(verifySignedValue(`${signed}x`, secret), null);
  assert.equal(verifySignedValue(signed, "different-secret-1234567890"), null);
});

test("URL and text sanitization reject dangerous schemes", () => {
  assert.equal(isSafeHttpUrl("https://openstax.org/books"), true);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpUrl("data:text/html,<script>1</script>"), false);

  assert.equal(isSafeAssetUrl("/api/uploads/sample.png"), true);
  assert.equal(isSafeAssetUrl("//evil.example.com/x.png"), false);
  assert.equal(isSafeAssetUrl("javascript:void(0)"), false);

  assert.equal(sanitizeText("Hello\u0000\u0007 World  "), "Hello World");
});

test("upload validation verifies magic bytes and blocks spoofed types", () => {
  const validPng = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  const pngRes = validateUploadBuffer(validPng, "image/png", "image");
  assert.equal(pngRes.ok, true);
  if (pngRes.ok) {
    assert.match(pngRes.file.generatedFilename, /^[0-9a-f-]+\.png$/);
  }

  const fakeSvgAsPng = new TextEncoder().encode("<svg onload=alert(1)></svg>");
  const badRes = validateUploadBuffer(fakeSvgAsPng, "image/png", "image");
  assert.equal(badRes.ok, false);

  const validPdf = new TextEncoder().encode("%PDF-1.7\n1 0 obj\n");
  const pdfOk = validateUploadBuffer(validPdf, "application/pdf", "preview_pdf");
  assert.equal(pdfOk.ok, true);
  const pdfBlockedForImage = validateUploadBuffer(validPdf, "application/pdf", "image");
  assert.equal(pdfBlockedForImage.ok, false);
});

test("admin auth fails closed, enforces 5-attempt lockout against IP rotation, manages independent sessions, and rotates password", async () => {
  const origCwd = process.cwd();
  const origHash = process.env.ADMIN_PASSWORD_HASH;
  const origSecret = process.env.ADMIN_SESSION_SECRET;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "oneblock-test-"));

  try {
    process.chdir(tmpDir);
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_SESSION_SECRET;

    // 1. Fail closed when env not configured
    const unconfigured = await loginAdminWithPassword({
      password: "anything-at-all",
      ipHeader: "1.2.3.4",
      userAgent: "Mozilla/5.0",
    });
    assert.equal(unconfigured.ok, false);
    if (!unconfigured.ok) {
      assert.equal(unconfigured.status, 503);
    }

    // Configure fresh test credentials
    const initialPw = "OneBlock#InitialTest2026";
    process.env.ADMIN_PASSWORD_HASH = hashPassword(initialPw);
    process.env.ADMIN_SESSION_SECRET = "test-secret-0123456789abcdef0123456789";

    const baseTime = Date.UTC(2026, 11, 15, 10, 0, 0);

    // 2. 5 consecutive failed attempts (rotating IP each time to test anti-bypass)
    for (let i = 1; i <= 5; i++) {
      const attempt = await loginAdminWithPassword({
        password: "wrong-password",
        ipHeader: `10.0.0.${i}`,
        userAgent: `Agent-${i}`,
        nowMs: baseTime + i * 1000,
      });
      assert.equal(attempt.ok, false);
      if (!attempt.ok) {
        assert.equal(attempt.status, i === 5 ? 429 : 401);
      }
    }

    // 3. Even a correct password is blocked during 15-minute lockout
    const blockedDuringLockout = await loginAdminWithPassword({
      password: initialPw,
      ipHeader: "192.168.1.99",
      userAgent: "Mozilla/5.0",
      nowMs: baseTime + 60_000,
    });
    assert.equal(blockedDuringLockout.ok, false);
    if (!blockedDuringLockout.ok) {
      assert.equal(blockedDuringLockout.status, 429);
    }

    // 4. After 15 minutes, login succeeds on two independent devices
    const afterLockoutMs = baseTime + LOCKOUT_DURATION_MS + 10_000;
    const device1 = await loginAdminWithPassword({
      password: initialPw,
      ipHeader: "192.168.1.10",
      userAgent: "Mozilla/5.0 (Macintosh) Chrome/120.0",
      nowMs: afterLockoutMs,
    });
    const device2 = await loginAdminWithPassword({
      password: initialPw,
      ipHeader: "192.168.1.11",
      userAgent: "Mozilla/5.0 (iPhone) Safari/605.1",
      nowMs: afterLockoutMs + 1000,
    });
    assert.equal(device1.ok, true);
    assert.equal(device2.ok, true);
    if (!device1.ok || !device2.ok) return;

    const activeList = await listActiveAdminSessions(
      device1.session.id,
      afterLockoutMs + 2000,
    );
    assert.equal(activeList.length, 2);

    // 5. Inactivity timeout expires a session after SESSION_INACTIVITY_MS
    const expiredByInactivity = await verifyAdminSessionCookie(
      device2.cookieValue,
      afterLockoutMs + SESSION_INACTIVITY_MS + 5000,
    );
    assert.equal(expiredByInactivity, null);

    // 6. Absolute expiry expires session after SESSION_MAX_AGE_MS
    const expiredAbsolute = await verifyAdminSessionCookie(
      device1.cookieValue,
      afterLockoutMs + SESSION_MAX_AGE_MS + 1000,
    );
    assert.equal(expiredAbsolute, null);

    // Re-login device 1 & device 2 to test explicit logout and password rotation
    const fresh1 = await loginAdminWithPassword({
      password: initialPw,
      ipHeader: "10.0.0.1",
      userAgent: "Chrome",
      nowMs: afterLockoutMs,
    });
    const fresh2 = await loginAdminWithPassword({
      password: initialPw,
      ipHeader: "10.0.0.2",
      userAgent: "Firefox",
      nowMs: afterLockoutMs,
    });
    assert.equal(fresh1.ok && fresh2.ok, true);
    if (!fresh1.ok || !fresh2.ok) return;

    // Logout device 2 only
    await revokeAdminSession(fresh2.session.id);
    assert.equal(
      await verifyAdminSessionCookie(fresh2.cookieValue, afterLockoutMs + 1000),
      null,
    );
    assert.ok(
      await verifyAdminSessionCookie(fresh1.cookieValue, afterLockoutMs + 1000),
    );

    // Login device 3 then change password -> revokes device 3 & rotates device 1
    const fresh3 = await loginAdminWithPassword({
      password: initialPw,
      ipHeader: "10.0.0.3",
      userAgent: "Edge",
      nowMs: afterLockoutMs,
    });
    assert.equal(fresh3.ok, true);
    if (!fresh3.ok) return;

    const newPw = "OneBlock#RotatedStrong2026!";
    const rotated = await changeAdminPassword({
      currentPassword: initialPw,
      newPassword: newPw,
      confirmPassword: newPw,
      currentSessionId: fresh1.session.id,
    });
    assert.equal(rotated.ok, true);
    if (!rotated.ok) return;

    assert.equal(
      await verifyAdminSessionCookie(fresh3.cookieValue),
      null,
    );
    assert.ok(
      await verifyAdminSessionCookie(rotated.rotatedSession.cookieValue),
    );

    const oldPwRejected = await loginAdminWithPassword({
      password: initialPw,
      ipHeader: "10.0.0.4",
      userAgent: "Chrome",
    });
    assert.equal(oldPwRejected.ok, false);

    const newPwAccepted = await loginAdminWithPassword({
      password: newPw,
      ipHeader: "10.0.0.4",
      userAgent: "Chrome",
    });
    assert.equal(newPwAccepted.ok, true);
  } finally {
    process.chdir(origCwd);
    if (origHash === undefined) delete process.env.ADMIN_PASSWORD_HASH;
    else process.env.ADMIN_PASSWORD_HASH = origHash;
    if (origSecret === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = origSecret;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("public site data excludes drafts and expired notices, and rate-limits feedback", async () => {
  const origCwd = process.cwd();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "oneblock-repo-"));
  try {
    process.chdir(tmpDir);

    await upsertNotice({
      title: "Secret Draft Notice",
      body: "Must never appear publicly",
      category: "announcement",
      status: "draft",
    });
    await upsertNotice({
      title: "Expired Notice",
      body: "Already expired",
      category: "reminder",
      status: "published",
      expiresAt: "2020-01-01T00:00:00.000Z",
    });
    await upsertNotice({
      title: "Active Public Notice",
      body: "Visible to BSCE 1A visitors",
      category: "announcement",
      status: "published",
    });

    const pub = await getPublicSiteData();
    const titles = pub.notices.map((n) => n.title);
    assert.equal(titles.includes("Secret Draft Notice"), false);
    assert.equal(titles.includes("Expired Notice"), false);
    assert.equal(titles.includes("Active Public Notice"), true);

    const searchDraft = searchPublicContent(pub, "Secret Draft Notice");
    assert.equal(searchDraft.length, 0);

    const searchActive = searchPublicContent(pub, "Active Public Notice");
    assert.equal(searchActive.length, 1);

    for (let i = 1; i <= 5; i++) {
      const rl = await checkFeedbackRateLimit("client-key-1", 5, 60_000);
      assert.equal(rl.allowed, true);
    }
    const blocked = await checkFeedbackRateLimit("client-key-1", 5, 60_000);
    assert.equal(blocked.allowed, false);
  } finally {
    process.chdir(origCwd);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
