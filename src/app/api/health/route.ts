import { NextResponse } from "next/server";
import { isAdminAuthConfigured } from "@/lib/security/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "oneblock-bpsu-bsce-1a",
    supabaseConfigured: isSupabaseConfigured(),
    adminAuthConfigured: isAdminAuthConfigured(),
  });
}
