import fs from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { recordActivityLog } from "@/lib/data/repository";
import { requireAdminApi } from "@/lib/security/admin-route-guard";
import { sanitizeText } from "@/lib/security/crypto";
import {
  validateUploadBuffer,
  type UploadKind,
} from "@/lib/security/uploads";
import {
  getSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/client";

export async function POST(request: NextRequest) {
  const guard = await requireAdminApi(request);
  if (!guard.ok) return guard.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  const rawKind = sanitizeText(formData.get("kind"), 20);
  const kind: UploadKind = rawKind === "preview_pdf" ? "preview_pdf" : "image";
  const visibility =
    sanitizeText(formData.get("visibility"), 20) === "private"
      ? "private"
      : "public";

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const validated = validateUploadBuffer(bytes, file.type, kind);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.reason }, { status: 400 });
  }

  const folder = kind === "image" ? "media" : "previews";
  const storagePath = `${folder}/${validated.file.generatedFilename}`;

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const bucket =
      visibility === "private"
        ? "oneblock-private-assets"
        : "oneblock-public-media";

    const { error } = await sb.storage
      .from(bucket)
      .upload(storagePath, bytes, {
        contentType: validated.file.mimeType,
        upsert: false,
      });

    if (error) {
      return NextResponse.json(
        { error: `Storage upload failed: ${error.message}` },
        { status: 500 },
      );
    }

    const publicUrl =
      bucket === "oneblock-public-media"
        ? sb.storage.from(bucket).getPublicUrl(storagePath).data.publicUrl
        : null;

    await recordActivityLog({
      eventType: "media_uploaded",
      actorLabel: `Shared Admin Session (${guard.session.id.slice(0, 8)})`,
      targetType: "storage",
      targetId: storagePath,
      outcome: "success",
      summary: `Uploaded ${validated.file.mimeType} (${validated.file.byteLength} bytes) to ${bucket}.`,
    });

    return NextResponse.json({
      ok: true,
      storageMode: "supabase",
      bucket,
      path: storagePath,
      url: publicUrl,
      mimeType: validated.file.mimeType,
      byteLength: validated.file.byteLength,
    });
  }

  // Local preview mode fallback (non-production local testing)
  const localDir = path.join(process.cwd(), ".oneblock-local", "uploads");
  fs.mkdirSync(localDir, { recursive: true });
  fs.writeFileSync(
    path.join(localDir, validated.file.generatedFilename),
    bytes,
  );

  await recordActivityLog({
    eventType: "media_uploaded_local_preview",
    actorLabel: `Shared Admin Session (${guard.session.id.slice(0, 8)})`,
    targetType: "storage",
    targetId: validated.file.generatedFilename,
    outcome: "success",
    summary: `Uploaded ${validated.file.mimeType} (${validated.file.byteLength} bytes) to local preview store.`,
  });

  return NextResponse.json({
    ok: true,
    storageMode: "local-preview",
    path: validated.file.generatedFilename,
    url: `/api/uploads/${validated.file.generatedFilename}`,
    mimeType: validated.file.mimeType,
    byteLength: validated.file.byteLength,
  });
}
