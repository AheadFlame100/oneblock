"use client";

import { usePreferences } from "@/components/providers/PreferencesProvider";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  dataMode?: "supabase" | "local-preview";
  notice?: string;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  dataMode,
  notice,
}: PageHeaderProps) {
  const { t } = usePreferences();

  return (
    <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {eyebrow ? (
          <p className="font-mono-code text-xs font-semibold tracking-widest uppercase text-[var(--accent-gold-strong)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--ink-secondary)]">
          {subtitle}
        </p>

        {notice ? (
          <p className="mt-4 inline-block rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--ink-secondary)]">
            {notice}
          </p>
        ) : null}

        {dataMode === "local-preview" ? (
          <p className="mt-3 text-xs font-mono-code text-[var(--ink-secondary)]">
            • {t.common.previewModeNotice}
          </p>
        ) : null}
      </div>
    </section>
  );
}
