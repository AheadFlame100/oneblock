"use client";

import Image from "next/image";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Officer, PublicSiteData } from "@/types/oneblock";

function OfficerCard({
  officer,
  language,
  t,
  featured = false,
}: {
  officer: Officer;
  language: "en" | "fil";
  t: ReturnType<typeof usePreferences>["t"];
  featured?: boolean;
}) {
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-lg border bg-[var(--bg-surface)] transition-shadow ${
        featured
          ? "border-[#D7B978] shadow-lg ring-1 ring-[#D7B978]/35"
          : "border-[var(--border-strong)] shadow-sm hover:shadow-md"
      }`}
    >
      {/* Elegant Architectural Double-Bevel Frame */}
      <div className="bg-[#101D35] p-3 sm:p-3.5">
        <div className="relative border border-[#D7B978]/75 bg-[#F5F3EE] p-1.5 shadow-inner dark:bg-[#0B1526]">
          {/* Subtle gold corner brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-10 h-3 w-3 border-t-2 border-l-2 border-[#D7B978]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 z-10 h-3 w-3 border-t-2 border-r-2 border-[#D7B978]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 z-10 h-3 w-3 border-b-2 border-l-2 border-[#D7B978]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 z-10 h-3 w-3 border-r-2 border-b-2 border-[#D7B978]"
          />

          <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[var(--bg-surface-muted)]">
            {officer.portraitUrl ? (
              <Image
                src={officer.portraitUrl}
                alt={
                  officer.portraitAlt ??
                  `${officer.fullName} — ${officer.position}`
                }
                fill
                sizes={featured ? "(max-width: 768px) 92vw, 380px" : "(max-width: 768px) 92vw, 300px"}
                className="object-cover"
              />
            ) : (
              <span className="px-4 text-center font-mono-code text-xs text-[var(--ink-secondary)]">
                [Approved Officer Portrait Slot]
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col border-t-2 border-[#D7B978] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded bg-[#101D35] px-2.5 py-0.5 font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[#D7B978]">
            {language === "fil" && officer.positionFil
              ? officer.positionFil
              : officer.position}
          </span>
          {officer.term ? (
            <span className="font-mono-code text-[11px] text-[var(--ink-secondary)]">
              {officer.term}
            </span>
          ) : null}
        </div>

        <h2
          className={`font-editorial mt-3 font-bold text-[var(--ink-primary)] ${
            featured ? "text-2xl" : "text-xl"
          }`}
        >
          {officer.fullName}
        </h2>

        {officer.isPlaceholder ? (
          <span className="mt-2 inline-block w-fit rounded border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] font-mono-code text-[var(--ink-secondary)]">
            {t.common.placeholderBadge}
          </span>
        ) : null}

        <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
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
  );
}

export function PeopleView({ data }: { data: PublicSiteData }) {
  const { language, t } = usePreferences();

  const sorted = [...data.officers].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  // Hierarchical tiers:
  // Tier 1: Block Mayor (solo centered at top)
  // Tier 2: Vice Mayor & Secretary (executive duo)
  // Tier 3: Treasurer, Auditor, PIO, Officer (core block council)
  const leadOfficer = sorted[0] ?? null;
  const secondTier = sorted.slice(1, 3);
  const thirdTier = sorted.slice(3);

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
        {sorted.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            {t.common.noResults}
          </p>
        ) : (
          <div className="space-y-8">
            {/* Tier 1: Solo Mayor centered at the top */}
            {leadOfficer ? (
              <div className="flex flex-col items-center">
                <div className="w-full max-w-sm">
                  <OfficerCard
                    officer={leadOfficer}
                    language={language}
                    t={t}
                    featured
                  />
                </div>
                {secondTier.length > 0 ? (
                  <div
                    aria-hidden="true"
                    className="hidden h-8 w-px bg-[#D7B978]/70 md:block"
                  />
                ) : null}
              </div>
            ) : null}

            {/* Tier 2: Executive Officers (Vice Mayor & Secretary) */}
            {secondTier.length > 0 ? (
              <div className="flex flex-col items-center">
                <div className="hidden h-px w-1/2 max-w-md bg-[#D7B978]/70 md:block" />
                <div className="grid w-full max-w-3xl gap-6 pt-0 md:grid-cols-2 md:pt-6">
                  {secondTier.map((officer) => (
                    <OfficerCard
                      key={officer.id}
                      officer={officer}
                      language={language}
                      t={t}
                    />
                  ))}
                </div>
                {thirdTier.length > 0 ? (
                  <div
                    aria-hidden="true"
                    className="hidden h-8 w-px bg-[#D7B978]/50 md:block"
                  />
                ) : null}
              </div>
            ) : null}

            {/* Tier 3: Treasurer, Auditor, PIO & Officers */}
            {thirdTier.length > 0 ? (
              <div className="flex flex-col items-center">
                <div className="hidden h-px w-3/4 max-w-4xl bg-[#D7B978]/50 lg:block" />
                <div className="grid w-full gap-6 pt-0 sm:grid-cols-2 lg:grid-cols-4 lg:pt-6">
                  {thirdTier.map((officer) => (
                    <OfficerCard
                      key={officer.id}
                      officer={officer}
                      language={language}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
