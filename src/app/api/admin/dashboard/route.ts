import { NextResponse, type NextRequest } from "next/server";
import { getAdminFullState } from "@/lib/data/repository";
import { listActiveAdminSessions } from "@/lib/security/admin-auth";
import { requireAdminApi } from "@/lib/security/admin-route-guard";
import { isSupabaseAdminConfigured } from "@/lib/supabase/client";

export async function GET(request: NextRequest) {
  const guard = await requireAdminApi(request, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const [fullState, sessions] = await Promise.all([
    getAdminFullState(),
    listActiveAdminSessions(guard.session.id),
  ]);

  return NextResponse.json({
    ...fullState,
    currentSession: guard.session,
    sessions,
    integrations: {
      supabaseConfigured: isSupabaseAdminConfigured(),
      emailProviderConfigured: Boolean(
        process.env.EMAIL_PROVIDER_API_KEY && process.env.EMAIL_FROM_ADDRESS,
      ),
      scheduledBackupsVerified: false,
      scheduledBackupsNote:
        "Automated backups / PITR are not verified until a Supabase plan and backup schedule are configured and tested.",
    },
  });
}
