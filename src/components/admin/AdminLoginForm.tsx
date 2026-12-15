"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LogoMark } from "@/components/brand/LogoMark";
import { ShieldIcon } from "@/components/ui/Icons";
import { BRAND } from "@/lib/brand";

export function AdminLoginForm({
  authConfigured,
  hasPasswordHash,
  hasSessionSecret,
  logoAvailable,
}: {
  authConfigured: boolean;
  hasPasswordHash: boolean;
  hasSessionSecret: boolean;
  logoAvailable: boolean;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Authentication failed.");
      } else {
        setPassword("");
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error during sign-in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-7 shadow-lg">
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] pb-5">
          <LogoMark size={44} hasLogoAsset={logoAvailable} />
          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-widest text-[var(--accent-gold-strong)]">
              {BRAND.shortCode} · Restricted
            </p>
            <h1 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
              ONEBLOCK Admin Portal
            </h1>
          </div>
        </div>

        {!authConfigured ? (
          <div className="mt-5 rounded-md border border-amber-600/40 bg-amber-900/10 p-4 text-xs leading-relaxed text-[var(--ink-primary)]">
            <p className="font-semibold">
              Admin authentication is not yet configured in environment variables.
            </p>
            <ul className="mt-2 space-y-1 font-mono-code text-[11px]">
              <li>
                • ADMIN_PASSWORD_HASH:{" "}
                <strong>{hasPasswordHash ? "OK" : "Missing or invalid"}</strong>
              </li>
              <li>
                • ADMIN_SESSION_SECRET:{" "}
                <strong>{hasSessionSecret ? "OK" : "Missing or <16 chars"}</strong>
              </li>
            </ul>
            <p className="mt-2 text-[var(--ink-secondary)]">
              Run <code className="font-mono-code">node scripts/hash-password.mjs</code>{" "}
              and set both variables in <code className="font-mono-code">.env.local</code>{" "}
              (or Vercel Environment Variables), then restart/redeploy.
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
            >
              Shared Admin Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={!authConfigured || submitting}
              className="mt-2 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] disabled:opacity-50"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded border border-red-700/30 bg-red-900/10 px-3 py-2 text-xs text-red-700 dark:text-red-300"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!authConfigured || submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#101D35] px-4 py-2.5 text-sm font-medium text-[#F5F3EE] transition-colors hover:bg-[#192D52] disabled:opacity-50"
          >
            <ShieldIcon className="h-4 w-4 text-[#D7B978]" />
            <span>{submitting ? "Verifying..." : "Sign in to Admin Portal"}</span>
          </button>
        </form>

        <div className="mt-6 space-y-2 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--ink-secondary)]">
          <p>
            • Server-side lockout triggers for 15 minutes after 5 consecutive failed attempts.
          </p>
          <p>
            • No email password recovery — reset manually via server environment configuration if forgotten.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="font-medium text-[var(--accent-gold-strong)] hover:underline"
            >
              ← Return to public website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
