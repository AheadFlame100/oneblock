import fs from "node:fs";
import path from "node:path";
import { BRAND } from "@/lib/brand";

export function hasApprovedLogoAsset(): boolean {
  const relative = BRAND.approvedLogoPath.replace(/^\/+/, "");
  return fs.existsSync(path.join(process.cwd(), "public", relative));
}
