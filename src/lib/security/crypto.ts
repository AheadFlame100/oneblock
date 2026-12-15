import crypto from "node:crypto";

const SCRYPT_KEYLEN = 64;
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  // Colon separator avoids '$' variable expansion in dotenv / Next.js env loaders.
  return `scrypt:${salt}:${derived.toString("hex")}`;
}

export function isScryptHashFormat(value: string | undefined | null): boolean {
  if (!value) return false;
  return value.startsWith("scrypt:") || value.startsWith("scrypt$");
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;
  const separator = storedHash.startsWith("scrypt:") ? ":" : "$";
  const parts = storedHash.split(separator);
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash || hexHash.length !== SCRYPT_KEYLEN * 2) {
    return false;
  }
  try {
    const expected = Buffer.from(hexHash, "hex");
    const actual = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, {
      N: SCRYPT_N,
      r: SCRYPT_R,
      p: SCRYPT_P,
    });
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export function generateToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString("base64url");
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function signValue(value: string, secret: string): string {
  const mac = crypto
    .createHmac("sha256", secret)
    .update(value, "utf8")
    .digest("base64url");
  return `${value}.${mac}`;
}

export function verifySignedValue(
  signedValue: string,
  secret: string,
): string | null {
  if (!signedValue || !secret) return null;
  const dotIdx = signedValue.lastIndexOf(".");
  if (dotIdx <= 0) return null;
  const value = signedValue.slice(0, dotIdx);
  const providedMac = signedValue.slice(dotIdx + 1);
  const expectedMac = crypto
    .createHmac("sha256", secret)
    .update(value, "utf8")
    .digest("base64url");

  try {
    const a = Buffer.from(providedMac, "utf8");
    const b = Buffer.from(expectedMac, "utf8");
    if (a.length !== b.length) return null;
    return crypto.timingSafeEqual(a, b) ? value : null;
  } catch {
    return null;
  }
}

export function sanitizeText(input: unknown, maxLength = 5000): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/\u0000/g, "")
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSafeAssetUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/") && !url.startsWith("//")) {
    return true;
  }
  return isSafeHttpUrl(url);
}
