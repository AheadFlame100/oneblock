import crypto from "node:crypto";

export type UploadKind = "image" | "preview_pdf";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_PDF_MIMES = new Set(["application/pdf"]);

export interface ValidatedUpload {
  mimeType: string;
  extension: "jpg" | "png" | "webp" | "pdf";
  generatedFilename: string;
  byteLength: number;
}

function detectMagicType(
  bytes: Uint8Array,
): { mime: string; ext: "jpg" | "png" | "webp" | "pdf" } | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }
  // WEBP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  // PDF: %PDF-
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { mime: "application/pdf", ext: "pdf" };
  }
  return null;
}

export function validateUploadBuffer(
  buffer: Uint8Array,
  declaredMime: string,
  kind: UploadKind,
): { ok: true; file: ValidatedUpload } | { ok: false; reason: string } {
  const maxBytes = kind === "image" ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;
  if (buffer.byteLength === 0) {
    return { ok: false, reason: "File is empty." };
  }
  if (buffer.byteLength > maxBytes) {
    return {
      ok: false,
      reason: `File exceeds ${Math.round(maxBytes / (1024 * 1024))} MB limit.`,
    };
  }

  const normalizedMime = declaredMime.toLowerCase().trim();
  const allowedMimes =
    kind === "image" ? ALLOWED_IMAGE_MIMES : ALLOWED_PDF_MIMES;
  if (!allowedMimes.has(normalizedMime)) {
    return {
      ok: false,
      reason:
        kind === "image"
          ? "Only JPEG, PNG, and WebP images are permitted (SVG/HTML/executables are blocked)."
          : "Only PDF files are permitted for library previews.",
    };
  }

  const detected = detectMagicType(buffer);
  if (!detected || detected.mime !== normalizedMime) {
    return {
      ok: false,
      reason: "File signature does not match the declared file type.",
    };
  }

  return {
    ok: true,
    file: {
      mimeType: detected.mime,
      extension: detected.ext,
      generatedFilename: `${crypto.randomUUID()}.${detected.ext}`,
      byteLength: buffer.byteLength,
    },
  };
}
