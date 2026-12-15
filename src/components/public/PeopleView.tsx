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
      className={`group flex flex-col overflow-hidden rounded-xl border bg-[var(--bg-surface)] transition-all duration-200 ${
        featured
          ? "border-[#D7B978] shadow-[0_18px_40px_-14px_rgba(16,29,53,0.35)] ring-1 ring-[#D7B978]/50"
          : "border-[var(--border-strong)] shadow-[0_10px_26px_-12px_rgba(16,29,53,0.22)] hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgba(16,29,53,0.3)]"
      }`}
    >
      {/* Brushed Brass & Midnight Navy Gallery Frame */}
      <div className="relative bg-gradient-to-br from-[#9C7A38] via-[#E8CE90] to-[#87672A] p-[5px] shadow-inner">
        <div className="bg-[#101D35] p-3 shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)] sm:p-3.5">
          <div className="relative border border-[#D7B978]/85 bg-[#F5F3EE] p-1.5 shadow-[inset_0_1px_4px_rgba(16,29,53,0.22)] dark:bg-[#0B1526]">
            {/* Mitered brass corner brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[2px] -left-[2px] z-10 h-4 w-4 border-t-2 border-l-2 border-[#D7B978]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[2px] -right-[2px] z-10 h-4 w-4 border-t-2 border-r-2 border-[#D7B978]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-10 h-4 w-4 border-b-2 border-l-2 border-[#D7B978]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-[2px] -bottom-[2px] z-10 h-4 w-4 border-r-2 border-b-2 border-[#D7B978]"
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
                  sizes={
                    featured
                      ? "(max-width: 768px) 92vw, 400px"
                      : "(max-width: 768px) 92vw, 300px"
                  }
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                />
              ) : (
                <span className="px-4 text-center font-mono-code text-xs text-[var(--ink-secondary)]">
                  [Approved Officer Portrait Slot]
                </span>
              )}
            </div>
          </div>

          {/* Brass Engraved Plaque Strip */}
          <div className="mt-2.5 flex items-center justify-between border-t border-[#D7B978]/35 pt-2">
            <span className="font-mono-code text-[10px] font-semibold tracking-[0.18em] uppercase text-[#D7B978]">
              {featured ? "★ Executive Lead" : "BSCE 1A Council"}
            </span>
            <span className="font-mono-code text-[10px] tracking-widest text-[#F5F3EE]/75">
              {officer.term ?? "BPSU"}
            </span>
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
          <span className="font-mono-code text-[11px] text-[var(--ink-secondary)]">
            0{officer.displayOrder}
          </span>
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
  // Tier 3: Treasurer, Auditor, PIO, Officer (core council)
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
          <div className="space-y-2">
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
                    className="hidden flex-col items-center md:flex"
                  >
                    <div className="h-7 w-[2px] bg-[#D7B978]/80" />
                    <div className="h-2.5 w-2.5 rotate-45 border border-[#D7B978] bg-[#101D35]" />
                    <div className="h-5 w-[2px] bg-[#D7B978]/80" />
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Tier 2: Executive Officers (Vice Mayor & Secretary) */}
            {secondTier.length > 0 ? (
              <div className="flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className="hidden h-[2px] w-1/2 max-w-md bg-[#D7B978]/70 md:block"
                />
                <div className="grid w-full max-w-3xl gap-6 pt-6 md:grid-cols-2">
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
                    className="hidden flex-col items-center lg:flex"
                  >
                    <div className="h-7 w-[2px] bg-[#D7B978]/65" />
                    <div className="h-2 w-2 rotate-45 border border-[#D7B978] bg-[#101D35]" />
                    <div className="h-5 w-[2px] bg-[#D7B978]/65" />
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Tier 3: Treasurer, Auditor, PIO & Officers */}
            {thirdTier.length > 0 ? (
              <div className="flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className="hidden h-[2px] w-3/4 max-w-4xl bg-[#D7B978]/60 lg:block"
                />
                <div className="grid w-full gap-6 pt-6 sm:grid-cols-2 lg:grid-cols-4">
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
