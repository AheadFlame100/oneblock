import { NextResponse, type NextRequest } from "next/server";
import {
  getPublicSiteData,
  searchPublicContent,
} from "@/lib/data/repository";
import { sanitizeText } from "@/lib/security/crypto";

export async function GET(request: NextRequest) {
  const q = sanitizeText(request.nextUrl.searchParams.get("q") ?? "", 120);
  if (!q) {
    return NextResponse.json({ query: "", results: [] });
  }
  const data = await getPublicSiteData();
  const results = searchPublicContent(data, q);
  return NextResponse.json({ query: q, results });
}
