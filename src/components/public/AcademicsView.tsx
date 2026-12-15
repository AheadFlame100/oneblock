"use client";

import { useMemo, useState } from "react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import type { PublicSiteData } from "@/types/oneblock";

export function AcademicsView({ data }: { data: PublicSiteData }) {
  const { language, t } = usePreferences();
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const semesters = useMemo(
    () => Array.from(new Set(data.subjects.map((s) => s.semester))),
    [data.subjects],
  );

  const filteredSubjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return data.subjects.filter((s) => {
      if (semesterFilter !== "all" && s.semester !== semesterFilter)
        return false;
      if (
        q &&
        !s.code.toLowerCase().includes(q) &&
        !s.title.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data.subjects, semesterFilter, searchTerm]);

  const regularResources = data.resources.filter(
    (r) => r.resourceType !== "project_showcase",
  );
  const projectShowcases = data.resources.filter(
    (r) => r.resourceType === "project_showcase",
  );

  return (
    <div>
      <PageHeader
        eyebrow={data.settings.programSection}
        title={t.academics.title}
        subtitle={t.academics.subtitle}
        notice={t.academics.privacyNote}
        dataMode={data.dataMode}
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Subject Directory */}
        <section>
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end">
            <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
              {t.academics.subjectsHeading}
            </h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter subjects..."
                aria-label="Filter subjects"
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--ink-primary)]"
              />
              <select
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                aria-label={t.academics.filterSemester}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--ink-primary)]"
              >
                <option value="all">{t.common.all}</option>
                {semesters.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {filteredSubjects.map((subject) => (
              <article
                key={subject.id}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono-code">
                  <span className="rounded bg-[#101D35] px-2 py-0.5 font-semibold text-[#D7B978]">
                    {subject.code}
                  </span>
                  <span className="text-[var(--ink-secondary)]">
                    {subject.semester}
                    {subject.units ? ` · ${subject.units} units` : ""}
                  </span>
                </div>
                <h3 className="font-editorial mt-3 text-lg font-bold text-[var(--ink-primary)]">
                  {language === "fil" && subject.titleFil
                    ? subject.titleFil
                    : subject.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                  {subject.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Study Materials & References */}
        <section>
          <h2 className="font-editorial border-b border-[var(--border-hairline)] pb-3 text-2xl font-bold text-[var(--ink-primary)]">
            {t.academics.resourcesHeading}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {regularResources.map((res) => {
              const href = res.externalUrl || res.fileUrl;
              return (
                <article
                  key={res.id}
                  className="flex flex-col justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  <div>
                    <p className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                      {res.subjectCode ?? "General"} ·{" "}
                      {res.resourceType.replace("_", " ")}
                    </p>
                    <h3 className="mt-1 font-semibold text-[var(--ink-primary)]">
                      {res.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                      {res.description}
                    </p>
                  </div>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-gold-strong)] hover:underline"
                    >
                      <span>{t.common.openLink}</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <p className="mt-4 font-mono-code text-xs text-[var(--ink-secondary)]">
                      {t.common.placeholderBadge}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Approved Project Showcases (if enabled in settings) */}
        {data.settings.enableProjectShowcase ? (
          <section>
            <h2 className="font-editorial border-b border-[var(--border-hairline)] pb-3 text-2xl font-bold text-[var(--ink-primary)]">
              {t.academics.showcaseHeading}
            </h2>
            {projectShowcases.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--ink-secondary)]">
                Approved student engineering showcases will appear here once published by class administrators.
              </p>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {projectShowcases.map((proj) => (
                  <article
                    key={proj.id}
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                  >
                    <h3 className="font-semibold text-[var(--ink-primary)]">
                      {proj.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                      {proj.description}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}
