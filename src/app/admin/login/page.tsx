import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { hasApprovedLogoAsset } from "@/lib/brand-server";
import {
  getActiveAdminSessionFromCookies,
  isAdminAuthConfigured,
} from "@/lib/security/admin-auth";

export default async function AdminLoginPage() {
  const existingSession = await getActiveAdminSessionFromCookies();
  if (existingSession) {
    redirect("/admin");
  }

  const logoAvailable = hasApprovedLogoAsset();

  return (
    <AdminLoginForm
      authConfigured={isAdminAuthConfigured()}
      logoAvailable={logoAvailable}
    />
  );
}
