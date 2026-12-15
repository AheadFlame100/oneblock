import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export function getSiteBaseUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      return new URL(raw);
    } catch {
      // fall back below
    }
  }
  return new URL("https://oneblock-six.vercel.app");
}

export function createPageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const fullTitle = `${title} · ${BRAND.name}`;
  return {
    title,
    description,
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: `${BRAND.name} — BPSU BSCE 1A`,
      type: "website",
      locale: "en_PH",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
