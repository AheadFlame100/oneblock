"use client";

import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/brand/LogoMark";
import { Book3D } from "@/components/library/Book3D";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  PinIcon,
} from "@/components/ui/Icons";
import type { PublicSiteData } from "@/types/oneblock";

export function HomeView({ data }: { data: PublicSiteData }) {
  const { language, logoAvailable, t } = usePreferences();

  const topNotices = data.notices.slice(0, 3);
  const topOfficers = data.officers.slice(0, 3);
  const topAchievements = data.achievements.slice(0, 2);
  const topBooks = data.books
    .filter((b) => b.category === "Civil Engineering" || b.featured)
    .slice(0, 3);
  const topEvents = data.events.slice(0, 2);
  const topGallery = data.gallery.slice(0, 3);

  return (
    <div>
      {/* Architectural Editorial Hero */}
      <section className="drafting-grid border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-mono-code text-xs font-semibold tracking-widest uppercase text-[var(--accent-gold-strong)]">
                {t.home.eyebrow}
              </p>
              <h1 className="font-editorial mt-3 text-4xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                {t.home.heroTitle}
              </h1>
              <p className="mt-3 font-editorial text-xl italic text-[var(--accent-gold-strong)]">
                “{language === "fil" ? data.settings.taglineFil : data.settings.tagline}”
              </p>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)]">
                {t.home.heroLead}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/notice-wall"
                  className="inline-flex items-center gap-2 rounded-md bg-[#101D35] px-5 py-2.5 text-sm font-medium text-[#F5F3EE] transition-colors hover:bg-[#192D52]"
                >
                  <PinIcon className="h-4 w-4 text-[#D7B978]" />
                  <span>{t.home.openNoticeWall}</span>
                </Link>
                <Link
                  href="/library"
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-gold)]"
                >
                  <BookOpenIcon className="h-4 w-4 text-[var(--accent-gold-strong)]" />
                  <span>{t.home.exploreLibrary}</span>
                </Link>
              </div>

              {data.dataMode === "local-preview" ? (
                <p className="mt-6 text-xs font-mono-code text-[var(--ink-secondary)]">
                  • {t.common.previewModeNotice}
                </p>
              ) : null}
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-lg border border-[var(--border-strong)] bg-[#101D35] p-6 text-[#F5F3EE] shadow-md">
                <div className="flex items-center gap-4 border-b border-white/15 pb-5">
                  <LogoMark size={58} hasLogoAsset={logoAvailable} />
                  <div>
                    <p className="font-mono-code text-[11px] tracking-widest uppercase text-[#D7B978]">
                      Block Dossier
                    </p>
                    <p className="font-editorial text-xl font-bold">ONEBLOCK</p>
                    <p className="text-xs text-[#B9C4D4]">
                      {data.settings.programSection}
                    </p>
                  </div>
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="text-[#B9C4D4]">
                      {language === "fil" ? "Mga Anunsyo" : "Active Notices"}
                    </dt>
                    <dd className="mt-1 font-mono-code text-lg font-semibold text-[#D7B978]">
                      {data.notices.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#B9C4D4]">
                      {language === "fil" ? "Mga Opisyal" : "Official Officers"}
                    </dt>
                    <dd className="mt-1 font-mono-code text-lg font-semibold text-[#D7B978]">
                      {data.officers.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#B9C4D4]">
                      {language === "fil" ? "Mga Asignatura" : "Subjects"}
                    </dt>
                    <dd className="mt-1 font-mono-code text-lg font-semibold text-[#D7B978]">
                      {data.subjects.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#B9C4D4]">
                      {language === "fil" ? "Mga Sanggunian" : "Library Entries"}
                    </dt>
                    <dd className="mt-1 font-mono-code text-lg font-semibold text-[#D7B978]">
                      {data.books.length}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Notices & Announcements */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
          <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
            {t.home.latestNotices}
          </h2>
          <Link
            href="/notice-wall"
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-gold-strong)] hover:underline"
          >
            <span>{t.home.viewAllNotices}</span>
            <ArrowUpRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {topNotices.map((notice) => (
            <article
              key={notice.id}
              className="flex flex-col justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-code uppercase">
                  <span className="rounded bg-[var(--bg-accent-subtle)] px-2 py-0.5 font-semibold text-[var(--ink-primary)]">
                    {notice.category}
                  </span>
                  {notice.pinned ? (
                    <span className="text-[var(--accent-gold-strong)]">
                      ★ {t.noticeWall.pinnedLabel}
                    </span>
                  ) : null}
                  {notice.isPlaceholder ? (
                    <span className="text-[var(--ink-secondary)]">
                      · Placeholder
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-3 font-editorial text-lg font-semibold text-[var(--ink-primary)]">
                  {language === "fil" && notice.titleFil
                    ? notice.titleFil
                    : notice.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {language === "fil" && notice.bodyFil
                    ? notice.bodyFil
                    : notice.body}
                </p>
              </div>
              <Link
                href={`/notice-wall?note=${encodeURIComponent(notice.id)}`}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-gold-strong)] hover:underline"
              >
                <span>{t.common.readMore}</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Two-Column Architectural Split: Officers + Academics & Library */}
      <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
                {t.home.officerHighlights}
              </h2>
              <Link
                href="/people"
                className="text-sm font-medium text-[var(--accent-gold-strong)] hover:underline"
              >
                {t.home.viewAllOfficers}
              </Link>
            </div>
            <ul className="mt-5 divide-y divide-[var(--border-hairline)]">
              {topOfficers.map((officer) => (
                <li key={officer.id} className="flex items-start gap-3.5 py-4 first:pt-0">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]">
                    {officer.portraitUrl ? (
                      <Image
                        src={officer.portraitUrl}
                        alt={officer.portraitAlt ?? officer.fullName}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                      {language === "fil" && officer.positionFil
                        ? officer.positionFil
                        : officer.position}
                    </p>
                    <p className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                      {officer.fullName}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-secondary)]">
                      {language === "fil" && officer.bioFil
                        ? officer.bioFil
                        : officer.bio}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
                {t.home.academicHighlights}
              </h2>
              <Link
                href="/academics"
                className="text-sm font-medium text-[var(--accent-gold-strong)] hover:underline"
              >
                {t.home.viewAcademics}
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {topBooks.map((book, idx) => (
                <div
                  key={book.id}
                  className="group flex flex-col justify-between gap-4 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
                >
                  <a
                    href={book.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 flex-1 items-center gap-4"
                  >
                    <div className="shrink-0">
                      <Book3D book={book} size="sm" floatIndex={idx} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-code">
                        <span className="font-semibold text-[var(--accent-gold-strong)]">
                          {book.category}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-semibold ${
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
                      <h3 className="mt-1 truncate font-semibold text-[var(--ink-primary)] group-hover:underline">
                        {book.title}
                      </h3>
                      <p className="truncate text-xs text-[var(--ink-secondary)]">
                        {book.author}
                      </p>
                    </div>
                  </a>
                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href={book.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded bg-[#101D35] px-3 py-1.5 text-xs font-medium text-[#F5F3EE] hover:bg-[#192D52]"
                    >
                      {book.availability === "free_full_access"
                        ? language === "fil"
                          ? "Basahin"
                          : "Read"
                        : "Preview"}
                    </a>
                    <Link
                      href={`/library?book=${encodeURIComponent(book.slug)}`}
                      className="rounded border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-gold)]"
                    >
                      {t.common.readMore}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Achievements, Events & Gallery Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
                {t.home.achievementHighlights}
              </h2>
              <Link
                href="/achievements"
                className="text-sm font-medium text-[var(--accent-gold-strong)] hover:underline"
              >
                {t.home.viewAchievements}
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              {topAchievements.map((item) => (
                <article
                  key={item.id}
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  <p className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                    {item.category} · {item.recipientScope}
                  </p>
                  <h3 className="mt-1 font-editorial text-lg font-semibold text-[var(--ink-primary)]">
                    {language === "fil" && item.titleFil
                      ? item.titleFil
                      : item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                    {language === "fil" && item.summaryFil
                      ? item.summaryFil
                      : item.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
                {t.home.eventHighlights}
              </h2>
              <Link
                href="/events"
                className="text-sm font-medium text-[var(--accent-gold-strong)] hover:underline"
              >
                {t.home.viewEvents}
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              {topEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  <p className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                    {ev.eventDateLabel ?? "Schedule Pending"} ·{" "}
                    {ev.location ?? "BPSU Main Campus"}
                  </p>
                  <h3 className="mt-1 font-editorial text-lg font-semibold text-[var(--ink-primary)]">
                    {language === "fil" && ev.titleFil ? ev.titleFil : ev.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                    {language === "fil" && ev.descriptionFil
                      ? ev.descriptionFil
                      : ev.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Gallery Preview Row (shown only when approved photos exist) */}
        {topGallery.length > 0 ? (
          <div className="mt-12">
            <div className="flex items-end justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
                {t.home.galleryHighlights}
              </h2>
              <Link
                href="/gallery"
                className="text-sm font-medium text-[var(--accent-gold-strong)] hover:underline"
              >
                {t.home.viewGallery}
              </Link>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {topGallery.map((g) => (
                <figure
                  key={g.id}
                  className="overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                >
                  {g.imageUrl ? (
                    <div className="relative flex aspect-square items-center justify-center bg-[var(--bg-surface-muted)]">
                      <Image
                        src={g.imageUrl}
                        alt={g.altText}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-contain"
                      />
                    </div>
                  ) : null}
                  <figcaption className="p-4">
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      {g.title}
                    </p>
                    {g.caption ? (
                      <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                        {g.caption}
                      </p>
                    ) : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ) : null}

        {/* Quick Section Links */}
        <div className="mt-12 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <h2 className="font-editorial text-xl font-bold text-[var(--ink-primary)]">
            {t.home.quickDirectory}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {[
              { href: "/about", label: t.nav.about },
              { href: "/people", label: t.nav.people },
              { href: "/academics", label: t.nav.academics },
              { href: "/library", label: t.nav.library },
              { href: "/notice-wall", label: t.nav.noticeWall },
              { href: "/achievements", label: t.nav.achievements },
              { href: "/events", label: t.nav.events },
              { href: "/contact", label: t.nav.contact },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded border border-[var(--border-hairline)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-gold)] hover:bg-[var(--bg-accent-subtle)]"
              >
                <span>{item.label}</span>
                <ArrowUpRightIcon className="h-4 w-4 text-[var(--accent-gold-strong)]" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
