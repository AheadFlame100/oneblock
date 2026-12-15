import { NextResponse, type NextRequest } from "next/server";
import {
  deleteEntityById,
  recordActivityLog,
  updateSiteSettings,
  upsertAchievement,
  upsertBook,
  upsertEvent,
  upsertGalleryItem,
  upsertNotice,
  upsertOfficer,
  upsertResource,
  upsertSubject,
} from "@/lib/data/repository";
import { requireAdminApi } from "@/lib/security/admin-route-guard";
import { isSafeAssetUrl, isSafeHttpUrl, sanitizeText } from "@/lib/security/crypto";
import type {
  AcademicResource,
  Achievement,
  EventItem,
  GalleryItem,
  LibraryAvailability,
  LibraryBook,
  LibraryCategory,
  LibraryFormat,
  NoticeCategory,
  NoticeTheme,
  PublicationStatus,
} from "@/types/oneblock";

const VALID_STATUSES = new Set<PublicationStatus>(["draft", "published", "archived"]);

function cleanStatus(val: unknown): PublicationStatus {
  const s = sanitizeText(val, 20) as PublicationStatus;
  return VALID_STATUSES.has(s) ? s : "draft";
}

function cleanOptionalAssetUrl(val: unknown): string | null {
  const s = sanitizeText(val, 500);
  if (!s) return null;
  return isSafeAssetUrl(s) ? s : null;
}

export async function POST(request: NextRequest) {
  const guard = await requireAdminApi(request);
  if (!guard.ok) return guard.response;

  let body: { entity?: unknown; payload?: Record<string, unknown> };
  try {
    body = (await request.json()) as {
      entity?: unknown;
      payload?: Record<string, unknown>;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const entity = sanitizeText(body.entity, 40);
  const payload = body.payload ?? {};
  const actorLabel = `Shared Admin Session (${guard.session.id.slice(0, 8)})`;

  try {
    switch (entity) {
      case "notice_posts": {
        const title = sanitizeText(payload.title, 180);
        const content = sanitizeText(payload.body, 5000);
        if (!title || !content) {
          return NextResponse.json(
            { error: "Title and body are required." },
            { status: 400 },
          );
        }
        const saved = await upsertNotice({
          id: sanitizeText(payload.id, 80) || undefined,
          title,
          titleFil: sanitizeText(payload.titleFil, 180) || null,
          body: content,
          bodyFil: sanitizeText(payload.bodyFil, 5000) || null,
          category: (sanitizeText(payload.category, 30) ||
            "announcement") as NoticeCategory,
          colorTheme: (sanitizeText(payload.colorTheme, 30) ||
            "ivory") as NoticeTheme,
          pinned: Boolean(payload.pinned),
          languageVersion: (sanitizeText(payload.languageVersion, 10) ||
            "both") as "en" | "fil" | "both",
          status: cleanStatus(payload.status),
          expiresAt: sanitizeText(payload.expiresAt, 50) || null,
        });
        await recordActivityLog({
          eventType: "notice_upserted",
          actorLabel,
          targetType: "notice_posts",
          targetId: saved.id,
          outcome: "success",
          summary: `Saved notice "${saved.title.slice(0, 60)}" (${saved.status}).`,
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      case "officers": {
        const fullName = sanitizeText(payload.fullName, 140);
        const position = sanitizeText(payload.position, 120);
        const bio = sanitizeText(payload.bio, 1500);
        if (!fullName || !position || !bio) {
          return NextResponse.json(
            { error: "Full name, position, and bio are required." },
            { status: 400 },
          );
        }
        const respRaw = Array.isArray(payload.responsibilities)
          ? payload.responsibilities
          : typeof payload.responsibilities === "string"
            ? payload.responsibilities.split("\n")
            : [];
        const saved = await upsertOfficer({
          id: sanitizeText(payload.id, 80) || undefined,
          fullName,
          position,
          positionFil: sanitizeText(payload.positionFil, 120) || null,
          bio,
          bioFil: sanitizeText(payload.bioFil, 1500) || null,
          responsibilities: respRaw
            .map((r) => sanitizeText(r, 200))
            .filter(Boolean),
          term: sanitizeText(payload.term, 80) || null,
          portraitUrl: cleanOptionalAssetUrl(payload.portraitUrl),
          portraitAlt: sanitizeText(payload.portraitAlt, 180) || null,
          displayOrder: Number(payload.displayOrder ?? 10) || 10,
          status: cleanStatus(payload.status),
        });
        await recordActivityLog({
          eventType: "officer_upserted",
          actorLabel,
          targetType: "officers",
          targetId: saved.id,
          outcome: "success",
          summary: `Saved officer "${saved.position}" (${saved.status}).`,
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      case "achievements": {
        const title = sanitizeText(payload.title, 180);
        const summary = sanitizeText(payload.summary, 2500);
        if (!title || !summary) {
          return NextResponse.json(
            { error: "Title and summary are required." },
            { status: 400 },
          );
        }
        const saved = await upsertAchievement({
          id: sanitizeText(payload.id, 80) || undefined,
          title,
          titleFil: sanitizeText(payload.titleFil, 180) || null,
          summary,
          summaryFil: sanitizeText(payload.summaryFil, 2500) || null,
          category: (sanitizeText(payload.category, 30) ||
            "recognition") as Achievement["category"],
          recipientScope: sanitizeText(payload.recipientScope, 120) || "BSCE 1A",
          awardedDate: sanitizeText(payload.awardedDate, 40) || null,
          supportingContext: sanitizeText(payload.supportingContext, 500) || null,
          imageUrl: cleanOptionalAssetUrl(payload.imageUrl),
          imageAlt: sanitizeText(payload.imageAlt, 180) || null,
          featured: Boolean(payload.featured),
          status: cleanStatus(payload.status),
        });
        await recordActivityLog({
          eventType: "achievement_upserted",
          actorLabel,
          targetType: "achievements",
          targetId: saved.id,
          outcome: "success",
          summary: `Saved achievement "${saved.title.slice(0, 60)}" (${saved.status}).`,
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      case "events": {
        const title = sanitizeText(payload.title, 180);
        const description = sanitizeText(payload.description, 3000);
        if (!title || !description) {
          return NextResponse.json(
            { error: "Title and description are required." },
            { status: 400 },
          );
        }
        const saved = await upsertEvent({
          id: sanitizeText(payload.id, 80) || undefined,
          title,
          titleFil: sanitizeText(payload.titleFil, 180) || null,
          description,
          descriptionFil: sanitizeText(payload.descriptionFil, 3000) || null,
          eventDateLabel: sanitizeText(payload.eventDateLabel, 80) || null,
          location: sanitizeText(payload.location, 160) || null,
          coverImageUrl: cleanOptionalAssetUrl(payload.coverImageUrl),
          coverImageAlt: sanitizeText(payload.coverImageAlt, 180) || null,
          featured: Boolean(payload.featured),
          status: cleanStatus(payload.status),
        } as EventItem);
        await recordActivityLog({
          eventType: "event_upserted",
          actorLabel,
          targetType: "events",
          targetId: saved.id,
          outcome: "success",
          summary: `Saved event "${saved.title.slice(0, 60)}" (${saved.status}).`,
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      case "gallery_items": {
        const title = sanitizeText(payload.title, 160);
        const altText = sanitizeText(payload.altText, 220);
        if (!title || !altText) {
          return NextResponse.json(
            { error: "Title and accessibility alt text are required." },
            { status: 400 },
          );
        }
        const saved = await upsertGalleryItem({
          id: sanitizeText(payload.id, 80) || undefined,
          title,
          caption: sanitizeText(payload.caption, 400) || null,
          category: (sanitizeText(payload.category, 30) ||
            "class") as GalleryItem["category"],
          imageUrl: cleanOptionalAssetUrl(payload.imageUrl),
          altText,
          consentVerified: Boolean(payload.consentVerified),
          capturedDateLabel: sanitizeText(payload.capturedDateLabel, 80) || null,
          featured: Boolean(payload.featured),
          status: cleanStatus(payload.status),
        });
        await recordActivityLog({
          eventType: "gallery_upserted",
          actorLabel,
          targetType: "gallery_items",
          targetId: saved.id,
          outcome: "success",
          summary: `Saved gallery item "${saved.title.slice(0, 60)}" (${saved.status}).`,
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      case "subjects": {
        const code = sanitizeText(payload.code, 40);
        const title = sanitizeText(payload.title, 180);
        const semester = sanitizeText(payload.semester, 80);
        const description = sanitizeText(payload.description, 2000);
        if (!code || !title || !semester || !description) {
          return NextResponse.json(
            { error: "Code, title, semester, and description are required." },
            { status: 400 },
          );
        }
        const saved = await upsertSubject({
          id: sanitizeText(payload.id, 80) || undefined,
          code,
          title,
          titleFil: sanitizeText(payload.titleFil, 180) || null,
          semester,
          units:
            typeof payload.units === "number"
              ? payload.units
              : Number(payload.units) || null,
          description,
          status: cleanStatus(payload.status),
        });
        await recordActivityLog({
          eventType: "subject_upserted",
          actorLabel,
          targetType: "subjects",
          targetId: saved.id,
          outcome: "success",
          summary: `Saved subject ${saved.code} (${saved.status}).`,
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      case "resources": {
        const title = sanitizeText(payload.title, 180);
        const description = sanitizeText(payload.description, 2000);
        if (!title || !description) {
          return NextResponse.json(
            { error: "Title and description are required." },
            { status: 400 },
          );
        }
        const ext = sanitizeText(payload.externalUrl, 500);
        if (ext && !isSafeHttpUrl(ext)) {
          return NextResponse.json(
            { error: "External URL must start with http:// or https://." },
            { status: 400 },
          );
        }
        const saved = await upsertResource({
          id: sanitizeText(payload.id, 80) || undefined,
          subjectId: sanitizeText(payload.subjectId, 80) || null,
          subjectCode: sanitizeText(payload.subjectCode, 40) || null,
          title,
          description,
          resourceType: (sanitizeText(payload.resourceType, 30) ||
            "reference") as AcademicResource["resourceType"],
          externalUrl: ext || null,
          fileUrl: cleanOptionalAssetUrl(payload.fileUrl),
          status: cleanStatus(payload.status),
        });
        await recordActivityLog({
          eventType: "resource_upserted",
          actorLabel,
          targetType: "resources",
          targetId: saved.id,
          outcome: "success",
          summary: `Saved academic resource "${saved.title.slice(0, 60)}".`,
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      case "library_books": {
        const title = sanitizeText(payload.title, 200);
        const author = sanitizeText(payload.author, 160);
        const subject = sanitizeText(payload.subject, 120);
        const description = sanitizeText(payload.description, 2500);
        const sourceUrl = sanitizeText(payload.sourceUrl, 500);
        if (!title || !author || !subject || !description || !isSafeHttpUrl(sourceUrl)) {
          return NextResponse.json(
            {
              error:
                "Title, author, subject, description, and a valid http(s) lawful source URL are required.",
            },
            { status: 400 },
          );
        }
        const previewEmbed = sanitizeText(payload.previewEmbedUrl, 500);
        if (previewEmbed && !isSafeAssetUrl(previewEmbed)) {
          return NextResponse.json(
            { error: "Invalid preview URL." },
            { status: 400 },
          );
        }
        const saved = await upsertBook({
          id: sanitizeText(payload.id, 80) || undefined,
          slug: sanitizeText(payload.slug, 100) || undefined,
          title,
          author,
          subject,
          category: (sanitizeText(payload.category, 60) ||
            "Civil Engineering") as LibraryCategory,
          description,
          availability: (sanitizeText(payload.availability, 30) ||
            "preview_only") as LibraryAvailability,
          format: (sanitizeText(payload.format, 20) || "web") as LibraryFormat,
          coverUrl: cleanOptionalAssetUrl(payload.coverUrl),
          coverAlt: sanitizeText(payload.coverAlt, 180) || null,
          previewEmbedUrl: previewEmbed || null,
          previewNotes: sanitizeText(payload.previewNotes, 500) || null,
          sourceUrl,
          sourceLabel:
            sanitizeText(payload.sourceLabel, 120) || "External Lawful Source",
          licenseNotes:
            sanitizeText(payload.licenseNotes, 300) ||
            "Lawful external link verified by admin.",
          featured: Boolean(payload.featured),
          status: cleanStatus(payload.status),
        } as LibraryBook);
        await recordActivityLog({
          eventType: "library_book_upserted",
          actorLabel,
          targetType: "library_books",
          targetId: saved.id,
          outcome: "success",
          summary: `Saved library entry "${saved.title.slice(0, 60)}" (${saved.availability}).`,
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      case "site_settings": {
        const socialLinks = Array.isArray(payload.socialLinks)
          ? payload.socialLinks
              .map((s) => {
                const row = s as Record<string, unknown>;
                const label = sanitizeText(row.label, 80);
                const url = sanitizeText(row.url, 300);
                return label && isSafeHttpUrl(url) ? { label, url } : null;
              })
              .filter((x): x is { label: string; url: string } => Boolean(x))
          : undefined;

        const saved = await updateSiteSettings({
          tagline: sanitizeText(payload.tagline, 200) || undefined,
          taglineFil: sanitizeText(payload.taglineFil, 200) || undefined,
          aboutStory: sanitizeText(payload.aboutStory, 4000) || undefined,
          aboutStoryFil: sanitizeText(payload.aboutStoryFil, 4000) || undefined,
          mission: sanitizeText(payload.mission, 1500) || undefined,
          missionFil: sanitizeText(payload.missionFil, 1500) || undefined,
          vision: sanitizeText(payload.vision, 1500) || undefined,
          visionFil: sanitizeText(payload.visionFil, 1500) || undefined,
          contactEmail: sanitizeText(payload.contactEmail, 160) || undefined,
          contactOffice: sanitizeText(payload.contactOffice, 240) || undefined,
          socialLinks,
          enableProjectShowcase:
            typeof payload.enableProjectShowcase === "boolean"
              ? payload.enableProjectShowcase
              : undefined,
        });
        await recordActivityLog({
          eventType: "site_settings_updated",
          actorLabel,
          targetType: "site_settings",
          targetId: saved.id,
          outcome: "success",
          summary: "Updated website identity and contact settings.",
        });
        return NextResponse.json({ ok: true, item: saved });
      }

      default:
        return NextResponse.json(
          { error: `Unsupported content entity: ${entity}` },
          { status: 400 },
        );
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save item." },
      { status: 500 },
    );
  }
}

const DELETABLE_ENTITIES = new Set([
  "notice_posts",
  "officers",
  "achievements",
  "events",
  "gallery_items",
  "subjects",
  "resources",
  "library_books",
]);

export async function DELETE(request: NextRequest) {
  const guard = await requireAdminApi(request);
  if (!guard.ok) return guard.response;

  const entity = sanitizeText(request.nextUrl.searchParams.get("entity"), 40);
  const id = sanitizeText(request.nextUrl.searchParams.get("id"), 80);

  if (!DELETABLE_ENTITIES.has(entity) || !id) {
    return NextResponse.json(
      { error: "Valid entity and id are required." },
      { status: 400 },
    );
  }

  await deleteEntityById(
    entity as
      | "notice_posts"
      | "officers"
      | "achievements"
      | "events"
      | "gallery_items"
      | "subjects"
      | "resources"
      | "library_books",
    id,
  );

  await recordActivityLog({
    eventType: "content_deleted",
    actorLabel: `Shared Admin Session (${guard.session.id.slice(0, 8)})`,
    targetType: entity,
    targetId: id,
    outcome: "success",
    summary: `Deleted record ${id.slice(0, 8)} from ${entity}.`,
  });

  return NextResponse.json({ ok: true });
}
