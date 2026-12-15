#!/usr/bin/env node
import crypto from "node:crypto";
import readline from "node:readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Enter new strong ONEBLOCK admin password (min 12 chars): ", (pw) => {
  rl.close();
  const trimmed = pw.trim();
  if (trimmed.length < 12) {
    console.error("Error: Password must be at least 12 characters.");
    process.exit(1);
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(trimmed, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  const sessionSecret = crypto.randomBytes(32).toString("hex");
  console.log("\nAdd these to .env.local or Vercel Environment Variables (server-only):");
  console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt}:${derived.toString("hex")}`);
  console.log(`ADMIN_SESSION_SECRET=${sessionSecret}`);
});
