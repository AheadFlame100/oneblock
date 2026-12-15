"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/brand/LogoMark";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { ArrowUpIcon, ShieldIcon } from "@/components/ui/Icons";
import { BRAND } from "@/lib/brand";
import type { SiteSettings } from "@/types/oneblock";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const pathname = usePathname();
  const { language, logoAvailable, t } = usePreferences();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const quickLinks = [
    { href: "/", label: t.nav.home },
    { href: "/about", label: t.nav.about },
    { href: "/people", label: t.nav.people },
    { href: "/academics", label: t.nav.academics },
    { href: "/library", label: t.nav.library },
    { href: "/notice-wall", label: t.nav.noticeWall },
    { href: "/achievements", label: t.nav.achievements },
    { href: "/events", label: t.nav.events },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/contact", label: t.nav.contact },
  ];

  return (
    <>
      <footer className="mt-20 border-t border-[var(--border-hairline)] bg-[#101D35] text-[#F5F3EE]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <div className="flex items-center gap-3">
                <LogoMark size={44} hasLogoAsset={logoAvailable} />
                <div>
                  <p className="font-editorial text-xl font-bold tracking-tight text-[#F5F3EE]">
                    {BRAND.name}
                  </p>
                  <p className="text-xs text-[#D7B978]">
                    {language === "fil" ? settings.taglineFil : settings.tagline}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#D0D7E2]">
                {settings.institutionName}
                <br />
                {settings.programSection}
              </p>
            </div>

            <div className="md:col-span-5">
              <h2 className="text-xs font-semibold tracking-widest uppercase text-[#D7B978]">
                {t.footer.quickLinks}
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[#D0D7E2] transition-colors hover:text-[#D7B978]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h2 className="text-xs font-semibold tracking-widest uppercase text-[#D7B978]">
                {t.footer.connectBox}
              </h2>
              <p className="mt-4 text-sm text-[#D0D7E2]">
                {settings.contactOffice}
              </p>
              <p className="mt-2 text-xs font-mono-code text-[#B9C4D4]">
                {settings.contactEmail}
              </p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {settings.socialLinks.map((s, idx) => (
                  <li key={`${s.label}-${idx}`}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#D7B978] underline-offset-4 hover:underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#B9C4D4] sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {t.footer.copyright}
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded border border-white/20 px-3 py-1.5 text-xs font-medium text-[#F5F3EE] transition-colors hover:border-[#D7B978] hover:text-[#D7B978]"
            >
              <ArrowUpIcon className="h-3.5 w-3.5" />
              <span>{t.common.backToTop}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Discreet lower-right Admin Portal shortcut (not in primary nav) */}
      <Link
        href="/admin"
        aria-label={t.nav.adminPortal}
        title={t.nav.adminPortal}
        className="fixed right-4 bottom-4 z-30 inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)]/90 px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink-secondary)] shadow-sm backdrop-blur-xs transition-colors hover:border-[var(--accent-gold)] hover:text-[var(--ink-primary)]"
      >
        <ShieldIcon className="h-3.5 w-3.5 text-[var(--accent-gold-strong)]" />
        <span className="hidden sm:inline">{t.nav.adminPortal}</span>
      </Link>
    </>
  );
}
