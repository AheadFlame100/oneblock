import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { hasApprovedLogoAsset } from "@/lib/brand-server";
import { getAdminFullState } from "@/lib/data/repository";
import {
  getActiveAdminSessionFromCookies,
  listActiveAdminSessions,
} from "@/lib/security/admin-auth";
import { isSupabaseAdminConfigured } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getActiveAdminSessionFromCookies();
  if (!session) {
    redirect("/admin/login");
  }

  const [fullState, sessions] = await Promise.all([
    getAdminFullState(),
    listActiveAdminSessions(session.id),
  ]);

  const logoAvailable = hasApprovedLogoAsset();

  return (
    <AdminDashboard
      initialData={{
        ...fullState,
        currentSession: session,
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
      }}
      initialCsrfToken=""
      logoAvailable={logoAvailable}
    />
  );
}
