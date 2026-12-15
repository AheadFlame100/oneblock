"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { ArrowUpRightIcon, BookOpenIcon, CloseIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { LIBRARY_CATEGORIES } from "@/lib/brand";
import type {
  LibraryAvailability,
  LibraryBook,
  LibraryCategory,
  LibraryFormat,
  PublicSiteData,
} from "@/types/oneblock";

export function LibraryView({
  data,
  initialBookSlug,
}: {
  data: PublicSiteData;
  initialBookSlug?: string;
}) {
  const { language, t } = usePreferences();

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | LibraryCategory
  >("all");
  const [availability, setAvailability] = useState<
    "all" | LibraryAvailability
  >("all");
  const [format, setFormat] = useState<"all" | LibraryFormat>("all");
  const [selectedCollectionSlug, setSelectedCollectionSlug] = useState<
    string | null
  >(null);

  const initialBook = initialBookSlug
    ? data.books.find((b) => b.slug === initialBookSlug) ?? null
    : null;
  const [activeBook, setActiveBook] = useState<LibraryBook | null>(initialBook);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveBook(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeCollection = useMemo(
    () =>
      selectedCollectionSlug
        ? data.collections.find((c) => c.slug === selectedCollectionSlug) ?? null
        : null,
    [data.collections, selectedCollectionSlug],
  );

  // Order Civil Engineering books first when viewing "all".
  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const categoryRank = (cat: LibraryCategory) => {
      const idx = LIBRARY_CATEGORIES.indexOf(cat);
      return idx === -1 ? 99 : idx;
    };

    return data.books
      .filter((b) => {
        if (activeCollection && !activeCollection.bookIds.includes(b.id))
          return false;
        if (selectedCategory !== "all" && b.category !== selectedCategory)
          return false;
        if (availability !== "all" && b.availability !== availability)
          return false;
        if (format !== "all" && b.format !== format) return false;
        if (
          q &&
          !b.title.toLowerCase().includes(q) &&
          !b.author.toLowerCase().includes(q) &&
          !b.subject.toLowerCase().includes(q) &&
          !b.description.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const rankDiff = categoryRank(a.category) - categoryRank(b.category);
        if (rankDiff !== 0) return rankDiff;
        return Number(b.featured) - Number(a.featured);
      });
  }, [
    data.books,
    activeCollection,
    selectedCategory,
    availability,
    format,
    query,
  ]);

  return (
    <div>
      <PageHeader
        eyebrow={data.settings.programSection}
        title={t.library.title}
        subtitle={t.library.subtitle}
        notice={t.library.legalNotice}
        dataMode={data.dataMode}
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* Curated Collections */}
        <section>
          <h2 className="font-editorial text-xl font-bold text-[var(--ink-primary)]">
            {t.library.collectionsHeading}
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {data.collections.map((col) => {
              const active = selectedCollectionSlug === col.slug;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() =>
                    setSelectedCollectionSlug(active ? null : col.slug)
                  }
                  className={`rounded-md border p-4 text-left transition-colors ${
                    active
                      ? "border-[var(--accent-gold)] bg-[var(--bg-accent-subtle)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <p className="font-mono-code text-[11px] uppercase text-[var(--accent-gold-strong)]">
                    {col.bookIds.length} entries
                  </p>
                  <h3 className="font-editorial mt-1 text-lg font-bold text-[var(--ink-primary)]">
                    {language === "fil" && col.titleFil
                      ? col.titleFil
                      : col.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {language === "fil" && col.descriptionFil
                      ? col.descriptionFil
                      : col.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Search & Filters */}
        <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label htmlFor="library-search" className="sr-only">
                {t.common.search}
              </label>
              <input
                id="library-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, author, or subject..."
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(
                    e.target.value as "all" | LibraryCategory,
                  )
                }
                aria-label={t.library.categoriesHeading}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              >
                <option value="all">{t.common.all} Categories</option>
                {LIBRARY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={availability}
                onChange={(e) =>
                  setAvailability(
                    e.target.value as "all" | LibraryAvailability,
                  )
                }
                aria-label={t.library.filterAvailability}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              >
                <option value="all">{t.library.filterAvailability}</option>
                <option value="free_full_access">
                  {t.library.freeFullAccess}
                </option>
                <option value="preview_only">{t.library.previewOnly}</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={format}
                onChange={(e) =>
                  setFormat(e.target.value as "all" | LibraryFormat)
                }
                aria-label={t.library.filterFormat}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              >
                <option value="all">{t.library.filterFormat}</option>
                <option value="pdf">PDF</option>
                <option value="epub">EPUB</option>
                <option value="web">Web</option>
                <option value="reference">Reference</option>
              </select>
            </div>
          </div>

          {/* Quick Category Pills (Civil Engineering first) */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded border px-2.5 py-1 text-xs font-medium ${
                selectedCategory === "all"
                  ? "border-[var(--accent-gold)] bg-[#101D35] text-[#F5F3EE]"
                  : "border-[var(--border-hairline)] text-[var(--ink-secondary)]"
              }`}
            >
              {t.common.all}
            </button>
            {LIBRARY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded border px-2.5 py-1 text-xs font-medium ${
                  selectedCategory === cat
                    ? "border-[var(--accent-gold)] bg-[#101D35] text-[#F5F3EE]"
                    : "border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Results */}
        {filteredBooks.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--ink-secondary)]">
            {t.common.noResults}
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book) => (
              <article
                key={book.id}
                className="flex flex-col justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code">
                    <span className="font-semibold text-[var(--accent-gold-strong)]">
                      {book.category}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-semibold ${
                        book.availability === "free_full_access"
                          ? "bg-emerald-900/15 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"
                          : "bg-amber-900/15 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200"
                      }`}
                    >
                      {book.availability === "free_full_access"
                        ? t.library.freeFullAccess
                        : t.library.previewOnly}
                    </span>
                  </div>

                  <h3 className="font-editorial mt-3 text-lg font-bold text-[var(--ink-primary)]">
                    {book.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[var(--ink-secondary)]">
                    {book.author} · {book.format.toUpperCase()}
                  </p>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {book.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveBook(book)}
                    className="inline-flex items-center gap-1.5 rounded border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent-gold)]"
                  >
                    <BookOpenIcon className="h-3.5 w-3.5" />
                    <span>{t.library.viewDetails}</span>
                  </button>

                  <a
                    href={book.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-gold-strong)] hover:underline"
                  >
                    <span>{t.library.openLawfulSource}</span>
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Book Detail & Permitted Preview Modal */}
      {activeBook ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeBook.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091221]/75 p-4 backdrop-blur-xs"
          onClick={() => setActiveBook(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                  {activeBook.category} · {activeBook.subject}
                </p>
                <h2 className="font-editorial mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                  {activeBook.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  {activeBook.author}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBook(null)}
                aria-label={t.common.close}
                className="rounded p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-12">
              <div className="relative flex aspect-[3/4] items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] sm:col-span-4">
                {activeBook.coverUrl ? (
                  <Image
                    src={activeBook.coverUrl}
                    alt={activeBook.coverAlt ?? activeBook.title}
                    fill
                    sizes="200px"
                    className="rounded object-cover"
                  />
                ) : (
                  <span className="px-3 text-center font-mono-code text-[11px] text-[var(--ink-secondary)]">
                    {activeBook.format.toUpperCase()} Reference
                  </span>
                )}
              </div>

              <div className="space-y-3 sm:col-span-8">
                <div className="flex flex-wrap gap-2 text-xs font-mono-code">
                  <span
                    className={`rounded px-2 py-0.5 font-semibold ${
                      activeBook.availability === "free_full_access"
                        ? "bg-emerald-900/15 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"
                        : "bg-amber-900/15 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200"
                    }`}
                  >
                    {activeBook.availability === "free_full_access"
                      ? t.library.freeFullAccess
                      : t.library.previewOnly}
                  </span>
                  <span className="rounded border border-[var(--border-hairline)] px-2 py-0.5 text-[var(--ink-secondary)]">
                    {activeBook.format.toUpperCase()}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[var(--ink-primary)]">
                  {activeBook.description}
                </p>

                <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--ink-secondary)]">
                  <p className="font-semibold text-[var(--ink-primary)]">
                    {t.library.permittedPreview}
                  </p>
                  <p className="mt-1">
                    {activeBook.previewNotes ?? t.library.noPreviewNote}
                  </p>
                  <p className="mt-2 font-mono-code text-[11px]">
                    License: {activeBook.licenseNotes}
                  </p>
                </div>

                {activeBook.previewEmbedUrl ? (
                  <div className="overflow-hidden rounded border border-[var(--border-hairline)]">
                    <iframe
                      src={activeBook.previewEmbedUrl}
                      title={`Preview of ${activeBook.title}`}
                      className="h-64 w-full"
                    />
                  </div>
                ) : null}

                <div className="pt-2">
                  <a
                    href={activeBook.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#101D35] px-4 py-2 text-sm font-medium text-[#F5F3EE] hover:bg-[#192D52]"
                  >
                    <span>
                      {t.library.openLawfulSource} ({activeBook.sourceLabel})
                    </span>
                    <ArrowUpRightIcon className="h-4 w-4 text-[#D7B978]" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
