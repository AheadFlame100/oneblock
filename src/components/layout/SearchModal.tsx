"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";
import type { SearchResultItem } from "@/types/oneblock";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const TYPE_LABELS: Record<
  SearchResultItem["type"],
  { en: string; fil: string }
> = {
  notice: { en: "Notice Wall", fil: "Paskilan" },
  officer: { en: "Class Officers", fil: "Mga Opisyal" },
  achievement: { en: "Achievements", fil: "Mga Tagumpay" },
  event: { en: "Events & Activities", fil: "Mga Kaganapan" },
  resource: { en: "Academics & Resources", fil: "Akademiko" },
  book: { en: "Online Library", fil: "Online na Aklatan" },
};

export function SearchModal({ open, onClose }: SearchModalProps) {
  const { language, t } = usePreferences();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        if (res.ok) {
          const json = (await res.json()) as { results: SearchResultItem[] };
          setResults(json.results ?? []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  const visibleResults = query.trim() ? results : [];
  const grouped = visibleResults.reduce<Record<string, SearchResultItem[]>>(
    (acc, item) => {
      if (!acc[item.type]) acc[item.type] = [];
      acc[item.type].push(item);
      return acc;
    },
    {},
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.common.search}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#091221]/70 px-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
          <SearchIcon className="h-5 w-5 shrink-0 text-[var(--ink-secondary)]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.common.searchPlaceholder}
            aria-label={t.common.searchPlaceholder}
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="rounded p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <p className="py-6 text-center text-sm text-[var(--ink-secondary)]">
              {language === "fil"
                ? "Mag-type upang maghanap sa mga pampublikong tala ng ONEBLOCK."
                : "Type a keyword to search published ONEBLOCK notices, officers, academics, library books, and events."}
            </p>
          ) : loading ? (
            <p className="py-6 text-center text-sm text-[var(--ink-secondary)]">
              {t.common.loading}
            </p>
          ) : visibleResults.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--ink-secondary)]">
              {t.common.noResults}
            </p>
          ) : (
            <div className="space-y-5">
              {Object.entries(grouped).map(([type, items]) => {
                const labelObj =
                  TYPE_LABELS[type as SearchResultItem["type"]];
                return (
                  <section key={type}>
                    <h3 className="mb-2 border-b border-[var(--border-hairline)] pb-1 text-xs font-semibold tracking-wider uppercase text-[var(--accent-gold-strong)]">
                      {labelObj ? labelObj[language] : type} ({items.length})
                    </h3>
                    <ul className="space-y-1.5">
                      {items.map((item) => (
                        <li key={item.id}>
                          <Link
                            href={item.href}
                            onClick={onClose}
                            className="flex items-start justify-between gap-3 rounded-md px-3 py-2 transition-colors hover:bg-[var(--bg-surface-muted)]"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-[var(--ink-secondary)]">
                                {item.subtitle}
                              </p>
                            </div>
                            {item.badge ? (
                              <span className="shrink-0 rounded border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                                {item.badge}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
