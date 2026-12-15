import { LibraryView } from "@/components/public/LibraryView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Online Library",
  "Civil Engineering-first digital library with curated BSCE collections, direct open-access textbooks, and lawful previews.",
  "/library",
);

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ book?: string }>;
}) {
  const [{ book }, data] = await Promise.all([
    searchParams,
    getPublicSiteData(),
  ]);
  return <LibraryView data={data} initialBookSlug={book} />;
}
