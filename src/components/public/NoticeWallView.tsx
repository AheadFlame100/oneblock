"use client";

import { useEffect, useMemo, useState } from "react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { CloseIcon, PinIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import type {
  NoticeCategory,
  NoticePost,
  NoticeTheme,
  PublicSiteData,
} from "@/types/oneblock";

const NOTE_THEMES: Record<NoticeTheme, string> = {
  ivory:
    "bg-[#FFFDF7] border-[#D9CEB8] text-[#101D35] dark:bg-[#232D3F] dark:border-[#D7B978]/35 dark:text-[#F5F3EE]",
  gold: "bg-[#FAF0D1] border-[#D7B978] text-[#101D35] dark:bg-[#3A301A] dark:border-[#D7B978]/50 dark:text-[#F5F3EE]",
  sage: "bg-[#E9F1E8] border-[#A7C0A3] text-[#101D35] dark:bg-[#1E3326] dark:border-[#7EA480]/45 dark:text-[#F5F3EE]",
  sky: "bg-[#E9F1FA] border-[#9EBAD9] text-[#101D35] dark:bg-[#1A2D46] dark:border-[#7EA6D4]/45 dark:text-[#F5F3EE]",
  terracotta:
    "bg-[#FCECE6] border-[#DBA491] text-[#101D35] dark:bg-[#3B231D] dark:border-[#D48A75]/45 dark:text-[#F5F3EE]",
};

const ROTATIONS = [
  "-rotate-1",
  "rotate-1",
  "-rotate-[0.6deg]",
  "rotate-[0.8deg]",
];

export function NoticeWallView({
  data,
  initialNoteId,
}: {
  data: PublicSiteData;
  initialNoteId?: string;
}) {
  const { language, reducedMotion, t } = usePreferences();
  const [categoryFilter, setCategoryFilter] = useState<"all" | NoticeCategory>(
    "all",
  );
  const [expandedNote, setExpandedNote] = useState<NoticePost | null>(() =>
    initialNoteId
      ? data.notices.find((n) => n.id === initialNoteId) ?? null
      : null,
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpandedNote(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredNotices = useMemo(() => {
    return data.notices.filter((n) => {
      if (categoryFilter !== "all" && n.category !== categoryFilter) {
        return false;
      }
      if (
        n.languageVersion !== "both" &&
        n.languageVersion !== language &&
        !(language === "en" && n.title)
      ) {
        return true;
      }
      return true;
    });
  }, [data.notices, categoryFilter, language]);

  const categories: ("all" | NoticeCategory)[] = [
    "all",
    "announcement",
    "reminder",
    "event",
    "deadline",
  ];

  return (
    <div>
      <PageHeader
        eyebrow={data.settings.programSection}
        title={t.noticeWall.title}
        subtitle={t.noticeWall.subtitle}
        notice={t.noticeWall.clickHint}
        dataMode={data.dataMode}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Notice categories"
          className="mb-6 flex flex-wrap gap-2"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={categoryFilter === cat}
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                categoryFilter === cat
                  ? "border-[var(--accent-gold)] bg-[#101D35] text-[#F5F3EE]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {t.noticeWall.categories[cat]}
            </button>
          ))}
        </div>

        {/* Corkboard Framed Bulletin Board */}
        <div className="corkboard-surface rounded-xl border-8 border-[#6B4E32] p-5 shadow-inner sm:p-8 dark:border-[#3D2E1E]">
          {filteredNotices.length === 0 ? (
            <div className="rounded-md bg-[var(--bg-surface)]/90 p-8 text-center text-sm text-[var(--ink-secondary)]">
              {t.common.noResults}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredNotices.map((note, idx) => {
                const rotation = reducedMotion
                  ? ""
                  : ROTATIONS[idx % ROTATIONS.length];
                const title =
                  language === "fil" && note.titleFil
                    ? note.titleFil
                    : note.title;
                const body =
                  language === "fil" && note.bodyFil ? note.bodyFil : note.body;

                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setExpandedNote(note)}
                    className={`group relative flex flex-col justify-between rounded-sm border p-5 text-left shadow-md ${
                      NOTE_THEMES[note.colorTheme]
                    } ${rotation} ${
                      reducedMotion
                        ? ""
                        : "transition-transform duration-200 hover:rotate-0 hover:-translate-y-1 hover:shadow-xl"
                    }`}
                  >
                    {/* Brass Pin & Tape Accent */}
                    <span
                      aria-hidden="true"
                      className="mx-auto mb-3 flex h-4 w-4 items-center justify-center rounded-full border border-[#8E6B2F] bg-[#D7B978] shadow-xs"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#6A4C1E]" />
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-code uppercase tracking-wider opacity-80">
                        <span>{t.noticeWall.categories[note.category]}</span>
                        {note.pinned ? (
                          <span className="inline-flex items-center gap-1 font-bold">
                            <PinIcon className="h-3 w-3" />
                            {t.noticeWall.pinnedLabel}
                          </span>
                        ) : null}
                      </div>

                      <h2 className="font-editorial mt-2.5 text-lg font-bold leading-snug">
                        {title}
                      </h2>
                      <p className="mt-2 line-clamp-4 text-sm leading-relaxed opacity-90">
                        {body}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-current/15 pt-2.5 text-[11px] font-mono-code opacity-75">
                      <span>
                        {new Date(note.publishedAt).toLocaleDateString()}
                      </span>
                      <span className="underline-offset-2 group-hover:underline">
                        {t.common.readMore}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Expanded Sticky Note Modal */}
      {expandedNote ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={expandedNote.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091221]/75 p-4 backdrop-blur-xs"
          onClick={() => setExpandedNote(null)}
        >
          <div
            className={`w-full max-w-xl rounded-md border-2 p-6 shadow-2xl sm:p-8 ${
              NOTE_THEMES[expandedNote.colorTheme]
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-current/15 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-code uppercase opacity-80">
                  <span>{t.noticeWall.categories[expandedNote.category]}</span>
                  {expandedNote.pinned ? (
                    <span>· {t.noticeWall.pinnedLabel}</span>
                  ) : null}
                </div>
                <h2 className="font-editorial mt-2 text-2xl font-bold">
                  {language === "fil" && expandedNote.titleFil
                    ? expandedNote.titleFil
                    : expandedNote.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setExpandedNote(null)}
                aria-label={t.common.close}
                className="rounded p-1.5 opacity-80 hover:opacity-100"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 whitespace-pre-line text-base leading-relaxed">
              {language === "fil" && expandedNote.bodyFil
                ? expandedNote.bodyFil
                : expandedNote.body}
            </div>

            <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-current/15 pt-4 text-xs font-mono-code opacity-80">
              <span>
                {t.noticeWall.publishedLabel}:{" "}
                {new Date(expandedNote.publishedAt).toLocaleDateString()}
              </span>
              {expandedNote.expiresAt ? (
                <span>
                  {t.noticeWall.expiresLabel}:{" "}
                  {new Date(expandedNote.expiresAt).toLocaleDateString()}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
