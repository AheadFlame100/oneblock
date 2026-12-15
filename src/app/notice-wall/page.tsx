import { NoticeWallView } from "@/components/public/NoticeWallView";
import { getPublicSiteData } from "@/lib/data/repository";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Notice Wall",
  "Interactive corkboard bulletin board for BPSU BSCE 1A announcements, reminders, deadlines, and events.",
  "/notice-wall",
);

export default async function NoticeWallPage({
  searchParams,
}: {
  searchParams: Promise<{ note?: string }>;
}) {
  const [{ note }, data] = await Promise.all([
    searchParams,
    getPublicSiteData(),
  ]);
  return <NoticeWallView data={data} initialNoteId={note} />;
}
