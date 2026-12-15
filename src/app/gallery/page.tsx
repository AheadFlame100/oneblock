import { GalleryView } from "@/components/public/GalleryView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Gallery",
  "Approved BSCE 1A class and campus activity photographs.",
  "/gallery",
);

export default async function GalleryPage() {
  const data = await getPublicSiteData();
  return <GalleryView data={data} />;
}
