"use client";

import { usePreferences } from "@/components/providers/PreferencesProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import type { PublicSiteData } from "@/types/oneblock";

export function AboutView({ data }: { data: PublicSiteData }) {
  const { language, t } = usePreferences();
  const s = data.settings;

  return (
    <div>
      <PageHeader
        eyebrow={s.programSection}
        title={t.about.title}
        subtitle={t.about.subtitle}
        dataMode={data.dataMode}
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <article className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
            {t.about.storyHeading}
          </h2>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[var(--ink-secondary)]">
            {language === "fil" ? s.aboutStoryFil : s.aboutStory}
          </p>
        </article>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <p className="font-mono-code text-xs font-semibold tracking-wider uppercase text-[var(--accent-gold-strong)]">
              01
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-bold text-[var(--ink-primary)]">
              {t.about.missionHeading}
            </h2>
            <p className="mt-3 leading-relaxed text-[var(--ink-secondary)]">
              {language === "fil" ? s.missionFil : s.mission}
            </p>
          </article>

          <article className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <p className="font-mono-code text-xs font-semibold tracking-wider uppercase text-[var(--accent-gold-strong)]">
              02
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-bold text-[var(--ink-primary)]">
              {t.about.visionHeading}
            </h2>
            <p className="mt-3 leading-relaxed text-[var(--ink-secondary)]">
              {language === "fil" ? s.visionFil : s.vision}
            </p>
          </article>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
            <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
              {t.about.valuesHeading}
            </h2>
            <ul className="mt-4 space-y-3">
              {s.coreValues.map((value, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 border-b border-[var(--border-hairline)] pb-3 last:border-b-0 last:pb-0"
                >
                  <span className="font-mono-code mt-0.5 text-xs font-bold text-[var(--accent-gold-strong)]">
                    0{idx + 1}
                  </span>
                  <span className="text-sm text-[var(--ink-primary)]">
                    {value}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <aside className="rounded-lg border border-[var(--border-strong)] bg-[#101D35] p-6 text-[#F5F3EE] lg:col-span-5">
            <h2 className="font-editorial text-2xl font-bold text-[#F5F3EE]">
              {t.about.contextHeading}
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#D7B978]">
                  Institution
                </dt>
                <dd className="mt-0.5 text-[#E8ECF2]">{s.institutionName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#D7B978]">
                  Program & Section
                </dt>
                <dd className="mt-0.5 text-[#E8ECF2]">{s.programSection}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#D7B978]">
                  Tagline
                </dt>
                <dd className="mt-0.5 italic text-[#E8ECF2]">
                  “{language === "fil" ? s.taglineFil : s.tagline}”
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
