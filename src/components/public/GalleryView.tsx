"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { CloseIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import type { GalleryItem, PublicSiteData } from "@/types/oneblock";

export function GalleryView({ data }: { data: PublicSiteData }) {
  const { language, t } = usePreferences();
  const [category, setCategory] = useState<
    "all" | GalleryItem["category"]
  >("all");
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(
    () =>
      category === "all"
        ? data.gallery
        : data.gallery.filter((g) => g.category === category),
    [data.gallery, category],
  );

  const categories: ("all" | GalleryItem["category"])[] = [
    "all",
    "class",
    "academic",
    "event",
    "campus",
  ];

  return (
    <div>
      <PageHeader
        eyebrow={data.settings.programSection}
        title={t.gallery.title}
        subtitle={t.gallery.subtitle}
        dataMode={data.dataMode}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${
                category === cat
                  ? "border-[var(--accent-gold)] bg-[#101D35] text-[#F5F3EE]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
              }`}
            >
              {cat === "all" ? t.common.all : cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
            <p className="text-sm text-[var(--ink-secondary)]">
              {language === "fil"
                ? "Wala pang nakalathalang aprubadong larawan sa galeriya. Maaaring mag-upload ang admin sa Events & Gallery."
                : "No approved gallery photographs have been published yet. Verified photos can be uploaded from the Admin Portal."}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className="group overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--accent-gold)]"
              >
                <div className="relative flex aspect-square items-center justify-center bg-[var(--bg-surface-muted)]">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.altText}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain"
                    />
                  ) : null}
                </div>
                <div className="p-4">
                  <p className="font-mono-code text-[11px] uppercase text-[var(--accent-gold-strong)]">
                    {item.category}
                    {item.capturedDateLabel ? ` · ${item.capturedDateLabel}` : ""}
                  </p>
                  <h2 className="mt-1 font-semibold text-[var(--ink-primary)] group-hover:underline">
                    {item.title}
                  </h2>
                  {item.caption ? (
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                      {item.caption}
                    </p>
                  ) : null}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {activeItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091221]/80 p-4"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3">
              <h2 className="font-editorial text-lg font-bold text-[var(--ink-primary)]">
                {activeItem.title}
              </h2>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label={t.common.close}
                className="rounded p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="relative flex aspect-[16/10] items-center justify-center bg-[var(--bg-surface-muted)]">
              {activeItem.imageUrl ? (
                <Image
                  src={activeItem.imageUrl}
                  alt={activeItem.altText}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              ) : (
                <span className="px-6 text-center font-mono-code text-xs text-[var(--ink-secondary)]">
                  {activeItem.altText}
                </span>
              )}
            </div>
            <div className="p-5">
              <p className="text-sm text-[var(--ink-secondary)]">
                {activeItem.caption ?? activeItem.altText}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
