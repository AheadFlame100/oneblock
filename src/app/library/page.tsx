import type { Metadata } from "next";
import { LibraryView } from "@/components/public/LibraryView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Online Library",
  description:
    "BSCE 1A Civil Engineering and general academic digital library with lawful links and permitted previews.",
};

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
