import type { Metadata } from "next";
import { NoticeWallView } from "@/components/public/NoticeWallView";
import { getPublicSiteData } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Notice Wall",
  description:
    "Interactive corkboard bulletin board for BSCE 1A reminders, deadlines, and announcements.",
};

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
