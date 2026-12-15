import { NextResponse, type NextRequest } from "next/server";
import { getActiveAdminSessionFromCookies } from "@/lib/security/admin-auth";
import { verifyCsrfRequest } from "@/lib/security/csrf";
import type { AdminSessionInfo } from "@/types/oneblock";

export async function requireAdminApi(
  request: NextRequest,
  options: { requireCsrf?: boolean } = {},
): Promise<
  | { ok: true; session: AdminSessionInfo }
  | { ok: false; response: NextResponse }
> {
  const needsCsrf =
    options.requireCsrf ?? !["GET", "HEAD", "OPTIONS"].includes(request.method);

  if (needsCsrf && !verifyCsrfRequest(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid or missing CSRF verification token." },
        { status: 403 },
      ),
    };
  }

  const session = await getActiveAdminSessionFromCookies();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Admin authentication required or session expired." },
        { status: 401 },
      ),
    };
  }

  return { ok: true, session };
}
