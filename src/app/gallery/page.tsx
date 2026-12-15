import type { Metadata } from "next";
import { GalleryView } from "@/components/public/GalleryView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Approved BSCE 1A class and campus photographs.",
};

export default async function GalleryPage() {
  const data = await getPublicSiteData();
  return <GalleryView data={data} />;
}
