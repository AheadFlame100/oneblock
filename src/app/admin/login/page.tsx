import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { hasApprovedLogoAsset } from "@/lib/brand-server";
import {
  getActiveAdminSessionFromCookies,
  getAdminAuthDiagnostics,
} from "@/lib/security/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const existingSession = await getActiveAdminSessionFromCookies();
  if (existingSession) {
    redirect("/admin");
  }

  const logoAvailable = hasApprovedLogoAsset();
  const diagnostics = getAdminAuthDiagnostics();

  return (
    <AdminLoginForm
      authConfigured={diagnostics.configured}
      hasPasswordHash={diagnostics.hasPasswordHash}
      hasSessionSecret={diagnostics.hasSessionSecret}
      logoAvailable={logoAvailable}
    />
  );
}
