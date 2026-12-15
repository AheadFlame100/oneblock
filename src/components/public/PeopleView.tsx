"use client";

import Image from "next/image";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import type { PublicSiteData } from "@/types/oneblock";

export function PeopleView({ data }: { data: PublicSiteData }) {
  const { language, t } = usePreferences();

  return (
    <div>
      <PageHeader
        eyebrow={data.settings.programSection}
        title={t.people.title}
        subtitle={t.people.subtitle}
        notice={t.people.privacyNotice}
        dataMode={data.dataMode}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {data.officers.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            {t.common.noResults}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.officers.map((officer) => (
              <article
                key={officer.id}
                className="flex flex-col overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xs"
              >
                <div className="relative flex aspect-square items-center justify-center border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]">
                  {officer.portraitUrl ? (
                    <Image
                      src={officer.portraitUrl}
                      alt={
                        officer.portraitAlt ??
                        `${officer.fullName} — ${officer.position}`
                      }
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="px-4 text-center font-mono-code text-xs text-[var(--ink-secondary)]">
                      [Approved Officer Portrait Slot]
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-semibold uppercase text-[var(--accent-gold-strong)]">
                      {language === "fil" && officer.positionFil
                        ? officer.positionFil
                        : officer.position}
                    </span>
                    {officer.term ? (
                      <span className="text-xs text-[var(--ink-secondary)]">
                        {t.people.term}: {officer.term}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="font-editorial mt-2 text-xl font-bold text-[var(--ink-primary)]">
                    {officer.fullName}
                  </h2>

                  {officer.isPlaceholder ? (
                    <span className="mt-2 inline-block w-fit rounded border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] font-mono-code text-[var(--ink-secondary)]">
                      {t.common.placeholderBadge}
                    </span>
                  ) : null}

                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {language === "fil" && officer.bioFil
                      ? officer.bioFil
                      : officer.bio}
                  </p>

                  {officer.responsibilities.length > 0 ? (
                    <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                        {t.people.responsibilities}
                      </h3>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--ink-secondary)]">
                        {officer.responsibilities.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
