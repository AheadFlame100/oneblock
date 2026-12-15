import { NextResponse, type NextRequest } from "next/server";
import {
  createManualBackupExport,
  recordActivityLog,
} from "@/lib/data/repository";
import { requireAdminApi } from "@/lib/security/admin-route-guard";

export async function POST(request: NextRequest) {
  const guard = await requireAdminApi(request);
  if (!guard.ok) return guard.response;

  const actorLabel = `Shared Admin Session (${guard.session.id.slice(0, 8)})`;
  const { exportPayload, backupRecord } =
    await createManualBackupExport(actorLabel);

  await recordActivityLog({
    eventType: "manual_backup_exported",
    actorLabel,
    targetType: "backup",
    targetId: backupRecord.id,
    outcome: "success",
    summary: `Exported ${backupRecord.recordCount} database record(s) as JSON.`,
  });

  return NextResponse.json({
    ok: true,
    backupRecord,
    exportPayload,
  });
}
