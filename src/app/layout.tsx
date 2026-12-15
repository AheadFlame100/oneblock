import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PreferencesProvider } from "@/components/providers/PreferencesProvider";
import { BRAND } from "@/lib/brand";
import { hasApprovedLogoAsset } from "@/lib/brand-server";
import { getPublicSiteData } from "@/lib/data/repository";
import type { FontScale, Language, ThemeMode } from "@/types/oneblock";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — BPSU BSCE 1A`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "ONEBLOCK — Official digital hub for Bataan Peninsula State University (BPSU) Main Campus, BS Civil Engineering Block 1A. One Identity. One Community. One Standard.",
  icons: {
    icon: BRAND.approvedLogoPath,
  },
  keywords: [
    "ONEBLOCK",
    "BPSU",
    "Bataan Peninsula State University",
    "BSCE 1A",
    "Civil Engineering",
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const rawLang = cookieStore.get("oneblock_lang")?.value;
  const rawTheme = cookieStore.get("oneblock_theme")?.value;
  const rawScale = cookieStore.get("oneblock_font_scale")?.value;
  const rawMotion = cookieStore.get("oneblock_reduced_motion")?.value;

  const initialLanguage: Language = rawLang === "fil" ? "fil" : "en";
  const initialTheme: ThemeMode = rawTheme === "dark" ? "dark" : "light";
  const initialFontScale: FontScale =
    rawScale === "sm" || rawScale === "lg" ? rawScale : "md";
  const initialReducedMotion = rawMotion === "true";

  const logoAvailable = hasApprovedLogoAsset();

  const siteData = await getPublicSiteData();

  return (
    <html
      lang={initialLanguage}
      data-theme={initialTheme}
      data-font-scale={initialFontScale}
      data-reduced-motion={String(initialReducedMotion)}
    >
      <body className="flex min-h-screen flex-col">
        <PreferencesProvider
          initialLanguage={initialLanguage}
          initialTheme={initialTheme}
          initialFontScale={initialFontScale}
          initialReducedMotion={initialReducedMotion}
          logoAvailable={logoAvailable}
        >
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter settings={siteData.settings} />
        </PreferencesProvider>
      </body>
    </html>
  );
}
