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

const NOTE_THEMES: Record<
  NoticeTheme,
  { card: string; strip: string; pin: string }
> = {
  ivory: {
    card: "bg-[#FFFDF3] border-[#E2D6BD] text-[#101D35] dark:bg-[#222B3C] dark:border-[#D7B978]/35 dark:text-[#F5F3EE]",
    strip: "bg-[#F3EBD6]/80 dark:bg-white/5",
    pin: "from-[#F3DF9F] via-[#D7B978] to-[#8C6A28]",
  },
  gold: {
    card: "bg-[#FBF0C4] border-[#DFC372] text-[#101D35] dark:bg-[#3A301A] dark:border-[#D7B978]/50 dark:text-[#F5F3EE]",
    strip: "bg-[#EFE0A2]/85 dark:bg-[#D7B978]/15",
    pin: "from-[#D96B52] via-[#B43C26] to-[#6E1E11]",
  },
  sage: {
    card: "bg-[#E6F1E3] border-[#B6CCB0] text-[#101D35] dark:bg-[#1E3326] dark:border-[#7EA480]/45 dark:text-[#F5F3EE]",
    strip: "bg-[#D5E6D0]/85 dark:bg-emerald-300/10",
    pin: "from-[#F3DF9F] via-[#D7B978] to-[#8C6A28]",
  },
  sky: {
    card: "bg-[#E5F0FA] border-[#AFC8E4] text-[#101D35] dark:bg-[#1A2D46] dark:border-[#7EA6D4]/45 dark:text-[#F5F3EE]",
    strip: "bg-[#D2E3F4]/85 dark:bg-sky-300/10",
    pin: "from-[#F3DF9F] via-[#D7B978] to-[#8C6A28]",
  },
  terracotta: {
    card: "bg-[#FCE8DF] border-[#E1B4A2] text-[#101D35] dark:bg-[#3B231D] dark:border-[#D48A75]/45 dark:text-[#F5F3EE]",
    strip: "bg-[#F6D5C7]/85 dark:bg-rose-300/10",
    pin: "from-[#F3DF9F] via-[#D7B978] to-[#8C6A28]",
  },
};

const ROTATIONS = [
  "-rotate-[1.4deg]",
  "rotate-[1.1deg]",
  "-rotate-[0.7deg]",
  "rotate-[0.9deg]",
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
      return true;
    });
  }, [data.notices, categoryFilter]);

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

        {/* Walnut & Brass Framed Real Corkboard */}
        <div className="rounded-xl bg-gradient-to-br from-[#5A3E25] via-[#7A5635] to-[#4A321D] p-2.5 shadow-[0_22px_50px_-15px_rgba(16,29,53,0.45)] sm:p-4 dark:from-[#2C1F14] dark:via-[#3D2B1B] dark:to-[#1F150D]">
          <div className="relative rounded-lg border border-[#D7B978]/45">
            {/* Brass corner frame brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 z-20 h-2.5 w-2.5 rounded-full border border-[#7C5A1E] bg-gradient-to-br from-[#F4E1A6] to-[#B48A3B] shadow-xs"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 z-20 h-2.5 w-2.5 rounded-full border border-[#7C5A1E] bg-gradient-to-br from-[#F4E1A6] to-[#B48A3B] shadow-xs"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 z-20 h-2.5 w-2.5 rounded-full border border-[#7C5A1E] bg-gradient-to-br from-[#F4E1A6] to-[#B48A3B] shadow-xs"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-2 z-20 h-2.5 w-2.5 rounded-full border border-[#7C5A1E] bg-gradient-to-br from-[#F4E1A6] to-[#B48A3B] shadow-xs"
            />

            <div className="corkboard-surface rounded-lg p-6 shadow-[inset_0_8px_26px_rgba(24,14,5,0.42)] sm:p-10">
              {/* Engraved Board Plaque */}
              <div className="mb-8 flex justify-center">
                <div className="inline-flex items-center gap-2 rounded-sm border border-[#D7B978]/70 bg-[#101D35]/95 px-4 py-1.5 shadow-md">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#D7B978]"
                  />
                  <span className="font-mono-code text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D7B978]">
                    ONEBLOCK · BSCE 1A Notice Board
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#D7B978]"
                  />
                </div>
              </div>

              {filteredNotices.length === 0 ? (
                <div className="mx-auto max-w-md rounded-md border border-[#D9CEB8] bg-[#FFFDF7]/95 p-8 text-center text-sm text-[#526174] shadow-md dark:border-[#D7B978]/30 dark:bg-[#13213B]/95 dark:text-[#B9C4D4]">
                  {t.common.noResults}
                </div>
              ) : (
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredNotices.map((note, idx) => {
                    const rotation = reducedMotion
                      ? ""
                      : ROTATIONS[idx % ROTATIONS.length];
                    const theme = NOTE_THEMES[note.colorTheme];
                    const title =
                      language === "fil" && note.titleFil
                        ? note.titleFil
                        : note.title;
                    const body =
                      language === "fil" && note.bodyFil
                        ? note.bodyFil
                        : note.body;

                    return (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => setExpandedNote(note)}
                        className={`sticky-note-paper group relative z-10 flex min-h-[240px] flex-col justify-between rounded-xs border text-left shadow-[0_6px_14px_rgba(16,22,34,0.24)] ${
                          theme.card
                        } ${rotation} ${
                          reducedMotion
                            ? ""
                            : "transition-all duration-200 hover:z-20 hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[0_14px_26px_rgba(16,22,34,0.34)]"
                        }`}
                      >
                        {/* Top adhesive strip + 3D pushpin or masking tape */}
                        <div
                          className={`relative flex h-9 items-center justify-between border-b border-current/10 px-4 ${theme.strip}`}
                        >
                          {note.pinned ? (
                            <span
                              aria-hidden="true"
                              className="absolute -top-2.5 left-1/2 -translate-x-1/2"
                            >
                              <span
                                className={`block h-5 w-5 rounded-full border border-black/25 bg-gradient-to-br ${theme.pin} shadow-[2px_4px_6px_rgba(0,0,0,0.45)]`}
                              >
                                <span className="mt-1 ml-1 block h-1.5 w-1.5 rounded-full bg-white/75" />
                              </span>
                            </span>
                          ) : (
                            <span
                              aria-hidden="true"
                              className="absolute -top-2 left-1/2 h-4 w-16 -translate-x-1/2 -rotate-2 border border-amber-900/15 bg-[#EFE6CE]/85 shadow-xs backdrop-blur-[1px] dark:bg-[#D7B978]/30"
                            />
                          )}

                          <span className="font-mono-code text-[10px] font-semibold uppercase tracking-wider opacity-80">
                            {t.noticeWall.categories[note.category]}
                          </span>

                          {note.pinned ? (
                            <span className="inline-flex items-center gap-1 font-mono-code text-[10px] font-bold uppercase text-[var(--accent-gold-strong)]">
                              <PinIcon className="h-3 w-3" />
                              {t.noticeWall.pinnedLabel}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex-1 px-5 pt-4 pb-3">
                          <h2 className="font-editorial text-lg font-bold leading-snug">
                            {title}
                          </h2>
                          <p className="mt-2.5 line-clamp-5 text-sm leading-relaxed opacity-90">
                            {body}
                          </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-current/10 px-5 py-2.5 text-[11px] font-mono-code opacity-75">
                          <span>
                            {new Date(note.publishedAt).toLocaleDateString()}
                          </span>
                          <span className="font-semibold underline-offset-2 group-hover:underline">
                            {t.common.readMore} →
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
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
            className={`sticky-note-paper w-full max-w-xl overflow-hidden rounded-sm border-2 shadow-2xl ${
              NOTE_THEMES[expandedNote.colorTheme].card
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-start justify-between gap-4 border-b border-current/15 px-6 py-4 ${
                NOTE_THEMES[expandedNote.colorTheme].strip
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-code uppercase opacity-80">
                  <span>{t.noticeWall.categories[expandedNote.category]}</span>
                  {expandedNote.pinned ? (
                    <span>· ★ {t.noticeWall.pinnedLabel}</span>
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

            <div className="px-6 py-6 whitespace-pre-line text-base leading-relaxed">
              {language === "fil" && expandedNote.bodyFil
                ? expandedNote.bodyFil
                : expandedNote.body}
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-current/15 px-6 py-3.5 text-xs font-mono-code opacity-80">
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
