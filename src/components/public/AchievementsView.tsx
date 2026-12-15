"use client";

import Image from "next/image";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import type { PublicSiteData } from "@/types/oneblock";

export function AchievementsView({ data }: { data: PublicSiteData }) {
  const { language, t } = usePreferences();

  return (
    <div>
      <PageHeader
        eyebrow={data.settings.programSection}
        title={t.achievements.title}
        subtitle={t.achievements.subtitle}
        notice={t.common.verifiedOnlyNotice}
        dataMode={data.dataMode}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {data.achievements.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              {item.imageUrl ? (
                <div className="relative aspect-[16/9] border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]">
                  <Image
                    src={item.imageUrl}
                    alt={item.imageAlt ?? item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              ) : null}

              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2 font-mono-code text-xs uppercase">
                  <span className="rounded bg-[var(--bg-accent-subtle)] px-2 py-0.5 font-semibold text-[var(--ink-primary)]">
                    {item.category}
                  </span>
                  <span className="text-[var(--ink-secondary)]">
                    {t.achievements.recipientLabel}: {item.recipientScope}
                  </span>
                </div>

                <h2 className="font-editorial mt-3 text-xl font-bold text-[var(--ink-primary)]">
                  {language === "fil" && item.titleFil
                    ? item.titleFil
                    : item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {language === "fil" && item.summaryFil
                    ? item.summaryFil
                    : item.summary}
                </p>

                <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--ink-secondary)]">
                  {item.awardedDate ? (
                    <div>
                      <dt className="inline font-semibold">
                        {t.achievements.dateLabel}:{" "}
                      </dt>
                      <dd className="inline">{item.awardedDate}</dd>
                    </div>
                  ) : null}
                  {item.supportingContext ? (
                    <div>
                      <dd>{item.supportingContext}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
