#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.");
  process.exit(1);
}

const sb = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const check = await sb.from("site_settings").select("id").limit(1);
  if (check.error) {
    console.error(
      "Supabase tables are not ready yet. Run supabase/migrations/0001_initial_schema.sql and 0002_storage_policies.sql in Supabase SQL Editor first.",
    );
    console.error("Detail:", check.error.message);
    process.exit(1);
  }

  console.log("Supabase connection verified. Run supabase/seed.sql in SQL Editor or verify existing rows:");
  const [notices, officers, books] = await Promise.all([
    sb.from("notice_posts").select("id", { count: "exact", head: true }),
    sb.from("officers").select("id", { count: "exact", head: true }),
    sb.from("library_books").select("id", { count: "exact", head: true }),
  ]);
  console.log({
    noticesCount: notices.count ?? 0,
    officersCount: officers.count ?? 0,
    libraryBooksCount: books.count ?? 0,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
