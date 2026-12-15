"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { CloseIcon } from "@/components/ui/Icons";
import type { Officer, PublicSiteData } from "@/types/oneblock";

function OfficerCard({
  officer,
  language,
  featured = false,
  onSelect,
}: {
  officer: Officer;
  language: "en" | "fil";
  featured?: boolean;
  onSelect: (officer: Officer) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(officer)}
      className={`group flex w-full flex-col overflow-hidden rounded-lg border bg-[var(--bg-surface)] text-left transition-all duration-200 ${
        featured
          ? "border-[#D7B978] shadow-[0_14px_30px_-12px_rgba(16,29,53,0.34)] ring-1 ring-[#D7B978]/50"
          : "border-[var(--border-strong)] shadow-[0_8px_20px_-10px_rgba(16,29,53,0.2)] hover:-translate-y-0.5 hover:border-[#D7B978]"
      }`}
    >
      {/* Brushed Brass & Midnight Navy Gallery Frame */}
      <div className="w-full bg-gradient-to-br from-[#9C7A38] via-[#E8CE90] to-[#87672A] p-[4px]">
        <div className="bg-[#101D35] p-2 shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]">
          <div className="relative border border-[#D7B978]/85 bg-[#F5F3EE] p-1 dark:bg-[#0B1526]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[2px] -left-[2px] z-10 h-3 w-3 border-t-2 border-l-2 border-[#D7B978]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[2px] -right-[2px] z-10 h-3 w-3 border-t-2 border-r-2 border-[#D7B978]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-10 h-3 w-3 border-b-2 border-l-2 border-[#D7B978]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-[2px] -bottom-[2px] z-10 h-3 w-3 border-r-2 border-b-2 border-[#D7B978]"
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
                  sizes={featured ? "240px" : "210px"}
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <span className="px-2 text-center font-mono-code text-[10px] text-[var(--ink-secondary)]">
                  [Portrait Slot]
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Compact Nameplate */}
      <div className="flex w-full flex-1 flex-col justify-between border-t-2 border-[#D7B978] px-3.5 py-2.5">
        <div>
          <div className="flex items-center justify-between gap-1.5">
            <span className="rounded bg-[#101D35] px-2 py-0.5 font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[#D7B978]">
              {language === "fil" && officer.positionFil
                ? officer.positionFil
                : officer.position}
            </span>
            <span className="font-mono-code text-[10px] text-[var(--ink-secondary)]">
              0{officer.displayOrder}
            </span>
          </div>
          <h2 className="font-editorial mt-1.5 truncate text-sm font-bold text-[var(--ink-primary)] sm:text-base">
            {officer.fullName}
          </h2>
        </div>

        <p className="mt-1 font-mono-code text-[10px] text-[var(--accent-gold-strong)] group-hover:underline">
          {language === "fil" ? "Tingnan ang tungkulin →" : "View bio & role →"}
        </p>
      </div>
    </button>
  );
}

export function PeopleView({ data }: { data: PublicSiteData }) {
  const { language, t } = usePreferences();
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOfficer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const sorted = [...data.officers].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  const leadOfficer = sorted[0] ?? null;
  const secondTier = sorted.slice(1, 3);
  const thirdTier = sorted.slice(3);

  return (
    <div>
      {/* Compact Header so officers appear immediately without long scrolling */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-5 sm:flex-row sm:items-end sm:px-6 lg:px-8">
          <div>
            <p className="font-mono-code text-[11px] font-semibold tracking-widest uppercase text-[var(--accent-gold-strong)]">
              {data.settings.programSection}
            </p>
            <h1 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              {t.people.title}
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-[var(--ink-secondary)] sm:text-sm">
              {t.people.subtitle}
            </p>
          </div>
          <p className="max-w-sm rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[11px] text-[var(--ink-secondary)]">
            {t.people.privacyNotice}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {sorted.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            {t.common.noResults}
          </p>
        ) : (
          <div className="space-y-1">
            {/* Tier 1: Solo Mayor centered at top */}
            {leadOfficer ? (
              <div className="flex flex-col items-center">
                <div className="w-full max-w-[230px]">
                  <OfficerCard
                    officer={leadOfficer}
                    language={language}
                    featured
                    onSelect={setSelectedOfficer}
                  />
                </div>
                {secondTier.length > 0 ? (
                  <div
                    aria-hidden="true"
                    className="hidden flex-col items-center md:flex"
                  >
                    <div className="h-4 w-[2px] bg-[#D7B978]/80" />
                    <div className="h-2 w-2 rotate-45 border border-[#D7B978] bg-[#101D35]" />
                    <div className="h-3 w-[2px] bg-[#D7B978]/80" />
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Tier 2: Vice Mayor & Secretary */}
            {secondTier.length > 0 ? (
              <div className="flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className="hidden h-[2px] w-[260px] bg-[#D7B978]/70 md:block"
                />
                <div className="grid w-full max-w-[490px] grid-cols-2 gap-4 pt-4 md:pt-3">
                  {secondTier.map((officer) => (
                    <OfficerCard
                      key={officer.id}
                      officer={officer}
                      language={language}
                      onSelect={setSelectedOfficer}
                    />
                  ))}
                </div>
                {thirdTier.length > 0 ? (
                  <div
                    aria-hidden="true"
                    className="hidden flex-col items-center md:flex"
                  >
                    <div className="h-4 w-[2px] bg-[#D7B978]/65" />
                    <div className="h-2 w-2 rotate-45 border border-[#D7B978] bg-[#101D35]" />
                    <div className="h-3 w-[2px] bg-[#D7B978]/65" />
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Tier 3: Treasurer, Auditor, PIO & Officer */}
            {thirdTier.length > 0 ? (
              <div className="flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className="hidden h-[2px] w-3/4 max-w-3xl bg-[#D7B978]/60 md:block"
                />
                <div className="grid w-full max-w-4xl grid-cols-2 gap-4 pt-4 md:grid-cols-4 md:pt-3">
                  {thirdTier.map((officer) => (
                    <OfficerCard
                      key={officer.id}
                      officer={officer}
                      language={language}
                      onSelect={setSelectedOfficer}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* Officer Bio & Responsibilities Modal */}
      {selectedOfficer ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedOfficer.fullName}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091221]/75 p-4 backdrop-blur-xs"
          onClick={() => setSelectedOfficer(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border border-[#D7B978] bg-[var(--bg-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[#101D35] px-5 py-3 text-[#F5F3EE]">
              <div>
                <p className="font-mono-code text-[11px] uppercase tracking-wider text-[#D7B978]">
                  {language === "fil" && selectedOfficer.positionFil
                    ? selectedOfficer.positionFil
                    : selectedOfficer.position}
                  {selectedOfficer.term ? ` · ${selectedOfficer.term}` : ""}
                </p>
                <h2 className="font-editorial text-xl font-bold">
                  {selectedOfficer.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOfficer(null)}
                aria-label={t.common.close}
                className="rounded p-1.5 text-[#F5F3EE]/80 hover:bg-white/10 hover:text-white"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <div className="bg-gradient-to-br from-[#9C7A38] via-[#E8CE90] to-[#87672A] p-1">
                  <div className="bg-[#101D35] p-2">
                    <div className="relative aspect-square border border-[#D7B978]/80 bg-[var(--bg-surface-muted)]">
                      {selectedOfficer.portraitUrl ? (
                        <Image
                          src={selectedOfficer.portraitUrl}
                          alt={
                            selectedOfficer.portraitAlt ??
                            selectedOfficer.fullName
                          }
                          fill
                          sizes="220px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 sm:col-span-7">
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {language === "fil" && selectedOfficer.bioFil
                    ? selectedOfficer.bioFil
                    : selectedOfficer.bio}
                </p>

                {selectedOfficer.responsibilities.length > 0 ? (
                  <div className="border-t border-[var(--border-hairline)] pt-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                      {t.people.responsibilities}
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--ink-secondary)]">
                      {selectedOfficer.responsibilities.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
