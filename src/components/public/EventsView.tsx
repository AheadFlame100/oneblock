"use client";

import Image from "next/image";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import type { PublicSiteData } from "@/types/oneblock";

export function EventsView({ data }: { data: PublicSiteData }) {
  const { language, t } = usePreferences();

  return (
    <div>
      <PageHeader
        eyebrow={data.settings.programSection}
        title={t.events.title}
        subtitle={t.events.subtitle}
        notice={t.events.noCalendarNote}
        dataMode={data.dataMode}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {data.events.map((ev) => (
            <article
              key={ev.id}
              className="grid overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] md:grid-cols-12"
            >
              {ev.coverImageUrl ? (
                <div className="relative flex aspect-[16/10] items-center justify-center bg-[var(--bg-surface-muted)] md:col-span-4 md:aspect-auto">
                  <Image
                    src={ev.coverImageUrl}
                    alt={ev.coverImageAlt ?? ev.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ) : null}

              <div className={`p-6 ${ev.coverImageUrl ? "md:col-span-8" : "md:col-span-12"}`}>
                <p className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                  {ev.eventDateLabel ?? "Date Pending"} ·{" "}
                  {ev.location ?? "BPSU Main Campus"}
                </p>
                <h2 className="font-editorial mt-2 text-2xl font-bold text-[var(--ink-primary)]">
                  {language === "fil" && ev.titleFil ? ev.titleFil : ev.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {language === "fil" && ev.descriptionFil
                    ? ev.descriptionFil
                    : ev.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
