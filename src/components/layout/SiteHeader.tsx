"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/brand/LogoMark";
import { SearchModal } from "@/components/layout/SearchModal";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  AccessibilityIcon,
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from "@/components/ui/Icons";
import { BRAND } from "@/lib/brand";

export function SiteHeader() {
  const pathname = usePathname();
  const {
    language,
    theme,
    fontScale,
    reducedMotion,
    logoAvailable,
    setLanguage,
    setTheme,
    setFontScale,
    setReducedMotion,
    t,
  } = usePreferences();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const primaryLinks = [
    { href: "/", label: t.nav.home },
    { href: "/about", label: t.nav.about },
    { href: "/people", label: t.nav.people },
    { href: "/academics", label: t.nav.academics },
    { href: "/library", label: t.nav.library },
    { href: "/notice-wall", label: t.nav.noticeWall },
  ];

  const communityLinks = [
    { href: "/achievements", label: t.nav.achievements },
    { href: "/events", label: t.nav.events },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/contact", label: t.nav.contact },
  ];

  const isCommunityActive = communityLinks.some(
    (item) => pathname === item.href,
  );

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-[#101D35] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#F5F3EE]"
      >
        {t.common.skipToContent}
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3 focus-visible:rounded"
          >
            <LogoMark size={40} hasLogoAsset={logoAvailable} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-editorial text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                  {BRAND.name}
                </span>
                <span className="hidden rounded border border-[var(--accent-gold)]/60 bg-[var(--bg-accent-subtle)] px-1.5 py-0.5 font-mono-code text-[10px] font-semibold tracking-wider text-[var(--ink-primary)] sm:inline-block">
                  {BRAND.shortCode}
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-[var(--ink-secondary)] md:block">
                {t.common.tagline}
              </p>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {primaryLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "border-[var(--accent-gold)] text-[var(--ink-primary)]"
                      : "border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div
              className="relative"
              onMouseLeave={() => setCommunityOpen(false)}
            >
              <button
                type="button"
                aria-expanded={communityOpen}
                onClick={() => setCommunityOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                  isCommunityActive
                    ? "border-[var(--accent-gold)] text-[var(--ink-primary)]"
                    : "border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{t.nav.community}</span>
                <ChevronDownIcon className="h-3.5 w-3.5" />
              </button>

              {communityOpen ? (
                <div className="absolute right-0 mt-0 w-56 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1.5 shadow-lg">
                  {communityLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setCommunityOpen(false)}
                      className={`block px-4 py-2 text-sm transition-colors ${
                        pathname === item.href
                          ? "bg-[var(--bg-accent-subtle)] font-semibold text-[var(--ink-primary)]"
                          : "text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.common.search}
              title={`${t.common.search} (⌘K)`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <SearchIcon className="h-4 w-4" />
              <span className="hidden sm:inline">{t.common.search}</span>
            </button>

            <button
              type="button"
              onClick={() => setLanguage(language === "en" ? "fil" : "en")}
              aria-label={`${t.controls.languageLabel}: ${language.toUpperCase()}`}
              className="rounded-md border border-[var(--border-hairline)] px-2.5 py-1.5 font-mono-code text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
            >
              {language === "en" ? "EN" : "FIL"}
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label={
                theme === "light" ? t.controls.darkMode : t.controls.lightMode
              }
              title={
                theme === "light" ? t.controls.darkMode : t.controls.lightMode
              }
              className="rounded-md border border-[var(--border-hairline)] p-1.5 text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
            >
              {theme === "light" ? (
                <MoonIcon className="h-4 w-4" />
              ) : (
                <SunIcon className="h-4 w-4" />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                aria-expanded={a11yOpen}
                aria-label={t.nav.accessibility}
                title={t.nav.accessibility}
                onClick={() => setA11yOpen((prev) => !prev)}
                className="rounded-md border border-[var(--border-hairline)] p-1.5 text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <AccessibilityIcon className="h-4 w-4" />
              </button>

              {a11yOpen ? (
                <div className="absolute right-0 mt-2 w-64 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 shadow-xl">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider uppercase text-[var(--ink-secondary)]">
                      {t.nav.accessibility}
                    </span>
                    <button
                      type="button"
                      onClick={() => setA11yOpen(false)}
                      aria-label={t.common.close}
                      className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-[var(--ink-primary)]">
                        {t.controls.fontSize}
                      </p>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            ["sm", t.controls.fontSmall],
                            ["md", t.controls.fontMedium],
                            ["lg", t.controls.fontLarge],
                          ] as const
                        ).map(([scale, label]) => (
                          <button
                            key={scale}
                            type="button"
                            onClick={() => setFontScale(scale)}
                            className={`rounded border px-2 py-1 text-xs font-medium ${
                              fontScale === scale
                                ? "border-[var(--accent-gold)] bg-[var(--bg-accent-subtle)] text-[var(--ink-primary)]"
                                : "border-[var(--border-hairline)] text-[var(--ink-secondary)]"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5">
                      <span className="text-xs font-medium text-[var(--ink-primary)]">
                        {t.controls.reducedMotion}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={reducedMotion}
                        onClick={() => setReducedMotion(!reducedMotion)}
                        className={`rounded border px-2.5 py-1 text-xs font-medium ${
                          reducedMotion
                            ? "border-[var(--accent-gold)] bg-[#101D35] text-[#F5F3EE]"
                            : "border-[var(--border-hairline)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {reducedMotion ? t.controls.on : t.controls.off}
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={t.nav.menu}
              className="rounded-md border border-[var(--border-hairline)] p-1.5 text-[var(--ink-primary)] lg:hidden"
            >
              {mobileOpen ? (
                <CloseIcon className="h-5 w-5" />
              ) : (
                <MenuIcon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {[...primaryLinks, ...communityLinks].map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-md px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-[var(--bg-accent-subtle)] text-[var(--ink-primary)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        ) : null}
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
