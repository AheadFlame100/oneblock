import crypto from "node:crypto";
import { mutateLocalStore, readLocalStore } from "@/lib/data/local-store";
import { DEFAULT_SITE_SETTINGS } from "@/lib/data/seed-placeholders";
import {
  mapAchievement,
  mapActivityLog,
  mapBackupRecord,
  mapBook,
  mapCollection,
  mapEvent,
  mapFeedback,
  mapFeedbackReply,
  mapGalleryItem,
  mapNotice,
  mapOfficer,
  mapResource,
  mapSiteSettings,
  mapSubject,
} from "@/lib/data/supabase-mappers";
import {
  getSupabaseAdminClient,
  getSupabaseAnonClient,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type {
  AcademicResource,
  Achievement,
  AdminActivityLog,
  BackupRecord,
  EventItem,
  FeedbackCategory,
  FeedbackReply,
  FeedbackStatus,
  FeedbackSubmission,
  GalleryItem,
  LibraryBook,
  NoticePost,
  Officer,
  PublicSiteData,
  SearchResultItem,
  SiteSettings,
  SubjectItem,
} from "@/types/oneblock";

function isActiveNotice(n: NoticePost, nowMs: number): boolean {
  if (n.status !== "published") return false;
  if (!n.expiresAt) return true;
  const exp = Date.parse(n.expiresAt);
  return Number.isNaN(exp) || exp > nowMs;
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const nowMs = Date.now();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAnonClient();
    if (sb) {
      try {
        const [
          settingsRes,
          noticesRes,
          officersRes,
          achievementsRes,
          eventsRes,
          galleryRes,
          subjectsRes,
          resourcesRes,
          booksRes,
          collectionsRes,
          collectionBooksRes,
        ] = await Promise.all([
          sb.from("site_settings").select("*").limit(1).maybeSingle(),
          sb
            .from("notice_posts")
            .select("*")
            .eq("status", "published")
            .order("pinned", { ascending: false })
            .order("published_at", { ascending: false }),
          sb
            .from("officers")
            .select("*")
            .eq("status", "published")
            .order("display_order", { ascending: true }),
          sb
            .from("achievements")
            .select("*")
            .eq("status", "published")
            .order("featured", { ascending: false })
            .order("created_at", { ascending: false }),
          sb
            .from("events")
            .select("*")
            .eq("status", "published")
            .order("featured", { ascending: false })
            .order("created_at", { ascending: false }),
          sb
            .from("gallery_items")
            .select("*")
            .eq("status", "published")
            .order("featured", { ascending: false })
            .order("created_at", { ascending: false }),
          sb
            .from("subjects")
            .select("*")
            .eq("status", "published")
            .order("code", { ascending: true }),
          sb
            .from("resources")
            .select("*")
            .eq("status", "published")
            .order("created_at", { ascending: false }),
          sb
            .from("library_books")
            .select("*")
            .eq("status", "published")
            .order("featured", { ascending: false })
            .order("title", { ascending: true }),
          sb
            .from("library_collections")
            .select("*")
            .eq("status", "published")
            .order("display_order", { ascending: true }),
          sb.from("collection_books").select("collection_id, book_id"),
        ]);

        const notices = (noticesRes.data ?? [])
          .map((r) => mapNotice(r as Record<string, unknown>))
          .filter((n) => isActiveNotice(n, nowMs));

        const bookLinks = (collectionBooksRes.data ?? []) as {
          collection_id: string;
          book_id: string;
        }[];

        return {
          dataMode: "supabase",
          settings: settingsRes.data
            ? mapSiteSettings(settingsRes.data as Record<string, unknown>)
            : DEFAULT_SITE_SETTINGS,
          notices,
          officers: (officersRes.data ?? []).map((r) =>
            mapOfficer(r as Record<string, unknown>),
          ),
          achievements: (achievementsRes.data ?? []).map((r) =>
            mapAchievement(r as Record<string, unknown>),
          ),
          events: (eventsRes.data ?? []).map((r) =>
            mapEvent(r as Record<string, unknown>),
          ),
          gallery: (galleryRes.data ?? []).map((r) =>
            mapGalleryItem(r as Record<string, unknown>),
          ),
          subjects: (subjectsRes.data ?? []).map((r) =>
            mapSubject(r as Record<string, unknown>),
          ),
          resources: (resourcesRes.data ?? []).map((r) =>
            mapResource(r as Record<string, unknown>),
          ),
          books: (booksRes.data ?? []).map((r) =>
            mapBook(r as Record<string, unknown>),
          ),
          collections: (collectionsRes.data ?? []).map((r) =>
            mapCollection(r as Record<string, unknown>, bookLinks),
          ),
        };
      } catch {
        // Fall through to local preview store only if Supabase query fails on initial unmigrated setup.
      }
    }
  }

  const local = readLocalStore();
  return {
    dataMode: "local-preview",
    settings: local.settings,
    notices: local.notices
      .filter((n) => isActiveNotice(n, nowMs))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned)),
    officers: local.officers
      .filter((o) => o.status === "published")
      .sort((a, b) => a.displayOrder - b.displayOrder),
    achievements: local.achievements.filter((a) => a.status === "published"),
    events: local.events.filter((e) => e.status === "published"),
    gallery: local.gallery.filter((g) => g.status === "published"),
    subjects: local.subjects.filter((s) => s.status === "published"),
    resources: local.resources.filter((r) => r.status === "published"),
    books: local.books.filter((b) => b.status === "published"),
    collections: local.collections
      .filter((c) => c.status === "published")
      .sort((a, b) => a.displayOrder - b.displayOrder),
  };
}

export function searchPublicContent(
  data: PublicSiteData,
  rawQuery: string,
): SearchResultItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const results: SearchResultItem[] = [];

  for (const n of data.notices) {
    if (
      n.title.toLowerCase().includes(q) ||
      n.body.toLowerCase().includes(q) ||
      (n.titleFil ?? "").toLowerCase().includes(q)
    ) {
      results.push({
        id: n.id,
        type: "notice",
        title: n.title,
        subtitle: n.body.slice(0, 120),
        href: `/notice-wall?note=${encodeURIComponent(n.id)}`,
        badge: n.category,
      });
    }
  }

  for (const o of data.officers) {
    if (
      o.fullName.toLowerCase().includes(q) ||
      o.position.toLowerCase().includes(q) ||
      o.bio.toLowerCase().includes(q)
    ) {
      results.push({
        id: o.id,
        type: "officer",
        title: o.fullName,
        subtitle: o.position,
        href: "/people",
        badge: "Officer",
      });
    }
  }

  for (const a of data.achievements) {
    if (
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q)
    ) {
      results.push({
        id: a.id,
        type: "achievement",
        title: a.title,
        subtitle: a.summary.slice(0, 120),
        href: "/achievements",
        badge: a.category,
      });
    }
  }

  for (const e of data.events) {
    if (
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q)
    ) {
      results.push({
        id: e.id,
        type: "event",
        title: e.title,
        subtitle: e.description.slice(0, 120),
        href: "/events",
        badge: e.eventDateLabel ?? "Event",
      });
    }
  }

  for (const r of data.resources) {
    if (
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      (r.subjectCode ?? "").toLowerCase().includes(q)
    ) {
      results.push({
        id: r.id,
        type: "resource",
        title: r.title,
        subtitle: `${r.subjectCode ?? "Academic"} — ${r.description.slice(0, 100)}`,
        href: "/academics",
        badge: r.resourceType,
      });
    }
  }

  for (const b of data.books) {
    if (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.subject.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
    ) {
      results.push({
        id: b.id,
        type: "book",
        title: b.title,
        subtitle: `${b.author} · ${b.category}`,
        href: `/library?book=${encodeURIComponent(b.slug)}`,
        badge:
          b.availability === "free_full_access"
            ? "Free Full Access"
            : "Preview Only",
      });
    }
  }

  return results;
}

export async function recordActivityLog(
  entry: Omit<AdminActivityLog, "id" | "createdAt">,
): Promise<void> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  if (isSupabaseAdminConfigured()) {
    try {
      const sb = getSupabaseAdminClient();
      await sb.from("admin_activity_logs").insert({
        id,
        event_type: entry.eventType,
        actor_label: entry.actorLabel,
        target_type: entry.targetType,
        target_id: entry.targetId ?? null,
        outcome: entry.outcome,
        summary: entry.summary,
        created_at: createdAt,
      });
      return;
    } catch {
      // Fallback to local log if DB unavailable.
    }
  }

  mutateLocalStore((state) => {
    state.adminActivityLogs.unshift({
      id,
      createdAt,
      ...entry,
    });
    state.adminActivityLogs = state.adminActivityLogs.slice(0, 250);
  });
}

export async function checkFeedbackRateLimit(
  clientKeyHash: string,
  maxRequests = 5,
  windowMs = 10 * 60 * 1000,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Date.now();

  if (isSupabaseAdminConfigured()) {
    try {
      const sb = getSupabaseAdminClient();
      const { data: existing } = await sb
        .from("rate_limit_buckets")
        .select("*")
        .eq("key", clientKeyHash)
        .maybeSingle();

      if (!existing) {
        await sb.from("rate_limit_buckets").insert({
          key: clientKeyHash,
          count: 1,
          window_start: new Date(now).toISOString(),
        });
        return { allowed: true, retryAfterSeconds: 0 };
      }

      const startMs = Date.parse(String(existing.window_start));
      if (Number.isNaN(startMs) || now - startMs > windowMs) {
        await sb
          .from("rate_limit_buckets")
          .update({ count: 1, window_start: new Date(now).toISOString() })
          .eq("key", clientKeyHash);
        return { allowed: true, retryAfterSeconds: 0 };
      }

      const nextCount = Number(existing.count ?? 0) + 1;
      if (nextCount > maxRequests) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((startMs + windowMs - now) / 1000),
        );
        return { allowed: false, retryAfterSeconds };
      }

      await sb
        .from("rate_limit_buckets")
        .update({ count: nextCount })
        .eq("key", clientKeyHash);
      return { allowed: true, retryAfterSeconds: 0 };
    } catch {
      // Fall through to local store
    }
  }

  return mutateLocalStore((state) => {
    const bucket = state.rateLimitBuckets.find((b) => b.key === clientKeyHash);
    if (!bucket) {
      state.rateLimitBuckets.push({
        key: clientKeyHash,
        count: 1,
        windowStart: new Date(now).toISOString(),
      });
      return { allowed: true, retryAfterSeconds: 0 };
    }
    const startMs = Date.parse(bucket.windowStart);
    if (Number.isNaN(startMs) || now - startMs > windowMs) {
      bucket.count = 1;
      bucket.windowStart = new Date(now).toISOString();
      return { allowed: true, retryAfterSeconds: 0 };
    }
    if (bucket.count + 1 > maxRequests) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((startMs + windowMs - now) / 1000),
        ),
      };
    }
    bucket.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  });
}

export async function createFeedbackSubmission(input: {
  senderName: string | null;
  senderEmail: string | null;
  category: FeedbackCategory;
  subject: string;
  message: string;
}): Promise<FeedbackSubmission> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const submission: FeedbackSubmission = {
    id,
    senderName: input.senderName,
    senderEmail: input.senderEmail,
    category: input.category,
    subject: input.subject,
    message: input.message,
    status: "new",
    replies: [],
    createdAt: now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("feedback").insert({
      id,
      sender_name: input.senderName,
      sender_email: input.senderEmail,
      category: input.category,
      subject: input.subject,
      message: input.message,
      status: "new",
      created_at: now,
      updated_at: now,
    });
    if (error) {
      throw new Error(`Failed to save feedback: ${error.message}`);
    }
    return submission;
  }

  mutateLocalStore((state) => {
    state.feedback.unshift(submission);
  });
  return submission;
}

export async function getAdminFullState() {
  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const [
      settingsRes,
      noticesRes,
      officersRes,
      achievementsRes,
      eventsRes,
      galleryRes,
      subjectsRes,
      resourcesRes,
      booksRes,
      collectionsRes,
      collectionBooksRes,
      feedbackRes,
      repliesRes,
      logsRes,
      backupsRes,
    ] = await Promise.all([
      sb.from("site_settings").select("*").limit(1).maybeSingle(),
      sb.from("notice_posts").select("*").order("updated_at", { ascending: false }),
      sb.from("officers").select("*").order("display_order", { ascending: true }),
      sb.from("achievements").select("*").order("updated_at", { ascending: false }),
      sb.from("events").select("*").order("updated_at", { ascending: false }),
      sb.from("gallery_items").select("*").order("updated_at", { ascending: false }),
      sb.from("subjects").select("*").order("code", { ascending: true }),
      sb.from("resources").select("*").order("updated_at", { ascending: false }),
      sb.from("library_books").select("*").order("title", { ascending: true }),
      sb.from("library_collections").select("*").order("display_order", { ascending: true }),
      sb.from("collection_books").select("collection_id, book_id"),
      sb.from("feedback").select("*").order("created_at", { ascending: false }),
      sb.from("feedback_replies").select("*").order("created_at", { ascending: false }),
      sb
        .from("admin_activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      sb
        .from("backup_records")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    const replies = (repliesRes.data ?? []).map((r) =>
      mapFeedbackReply(r as Record<string, unknown>),
    );
    const bookLinks = (collectionBooksRes.data ?? []) as {
      collection_id: string;
      book_id: string;
    }[];

    return {
      dataMode: "supabase" as const,
      settings: settingsRes.data
        ? mapSiteSettings(settingsRes.data as Record<string, unknown>)
        : DEFAULT_SITE_SETTINGS,
      notices: (noticesRes.data ?? []).map((r) =>
        mapNotice(r as Record<string, unknown>),
      ),
      officers: (officersRes.data ?? []).map((r) =>
        mapOfficer(r as Record<string, unknown>),
      ),
      achievements: (achievementsRes.data ?? []).map((r) =>
        mapAchievement(r as Record<string, unknown>),
      ),
      events: (eventsRes.data ?? []).map((r) =>
        mapEvent(r as Record<string, unknown>),
      ),
      gallery: (galleryRes.data ?? []).map((r) =>
        mapGalleryItem(r as Record<string, unknown>),
      ),
      subjects: (subjectsRes.data ?? []).map((r) =>
        mapSubject(r as Record<string, unknown>),
      ),
      resources: (resourcesRes.data ?? []).map((r) =>
        mapResource(r as Record<string, unknown>),
      ),
      books: (booksRes.data ?? []).map((r) =>
        mapBook(r as Record<string, unknown>),
      ),
      collections: (collectionsRes.data ?? []).map((r) =>
        mapCollection(r as Record<string, unknown>, bookLinks),
      ),
      feedback: (feedbackRes.data ?? []).map((r) =>
        mapFeedback(r as Record<string, unknown>, replies),
      ),
      activityLogs: (logsRes.data ?? []).map((r) =>
        mapActivityLog(r as Record<string, unknown>),
      ),
      backupRecords: (backupsRes.data ?? []).map((r) =>
        mapBackupRecord(r as Record<string, unknown>),
      ),
    };
  }

  const local = readLocalStore();
  return {
    dataMode: "local-preview" as const,
    settings: local.settings,
    notices: local.notices,
    officers: local.officers,
    achievements: local.achievements,
    events: local.events,
    gallery: local.gallery,
    subjects: local.subjects,
    resources: local.resources,
    books: local.books,
    collections: local.collections,
    feedback: local.feedback.map((f) => ({
      ...f,
      replies: local.feedbackReplies.filter((r) => r.feedbackId === f.id),
    })),
    activityLogs: local.adminActivityLogs,
    backupRecords: local.backupRecords,
  };
}

export async function upsertNotice(
  input: Partial<NoticePost> & Pick<NoticePost, "title" | "body" | "category">,
): Promise<NoticePost> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const record: NoticePost = {
    id,
    title: input.title,
    titleFil: input.titleFil ?? null,
    body: input.body,
    bodyFil: input.bodyFil ?? null,
    category: input.category,
    colorTheme: input.colorTheme ?? "ivory",
    pinned: Boolean(input.pinned),
    languageVersion: input.languageVersion ?? "both",
    status: input.status ?? "draft",
    publishedAt: input.publishedAt || now,
    expiresAt: input.expiresAt ?? null,
    isPlaceholder: false,
    createdAt: input.createdAt || now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("notice_posts").upsert({
      id: record.id,
      title: record.title,
      title_fil: record.titleFil,
      body: record.body,
      body_fil: record.bodyFil,
      category: record.category,
      color_theme: record.colorTheme,
      pinned: record.pinned,
      language_version: record.languageVersion,
      status: record.status,
      published_at: record.publishedAt,
      expires_at: record.expiresAt,
      is_placeholder: false,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  mutateLocalStore((state) => {
    const idx = state.notices.findIndex((n) => n.id === id);
    if (idx >= 0) {
      state.notices[idx] = { ...state.notices[idx], ...record };
    } else {
      state.notices.unshift(record);
    }
  });
  return record;
}

export async function deleteEntityById(
  entity:
    | "notice_posts"
    | "officers"
    | "achievements"
    | "events"
    | "gallery_items"
    | "subjects"
    | "resources"
    | "library_books"
    | "feedback",
  id: string,
): Promise<void> {
  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from(entity).delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  mutateLocalStore((state) => {
    switch (entity) {
      case "notice_posts":
        state.notices = state.notices.filter((x) => x.id !== id);
        break;
      case "officers":
        state.officers = state.officers.filter((x) => x.id !== id);
        break;
      case "achievements":
        state.achievements = state.achievements.filter((x) => x.id !== id);
        break;
      case "events":
        state.events = state.events.filter((x) => x.id !== id);
        break;
      case "gallery_items":
        state.gallery = state.gallery.filter((x) => x.id !== id);
        break;
      case "subjects":
        state.subjects = state.subjects.filter((x) => x.id !== id);
        break;
      case "resources":
        state.resources = state.resources.filter((x) => x.id !== id);
        break;
      case "library_books":
        state.books = state.books.filter((x) => x.id !== id);
        break;
      case "feedback":
        state.feedback = state.feedback.filter((x) => x.id !== id);
        state.feedbackReplies = state.feedbackReplies.filter(
          (r) => r.feedbackId !== id,
        );
        break;
    }
  });
}

export async function upsertOfficer(
  input: Partial<Officer> & Pick<Officer, "fullName" | "position" | "bio">,
): Promise<Officer> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const record: Officer = {
    id,
    fullName: input.fullName,
    position: input.position,
    positionFil: input.positionFil ?? null,
    bio: input.bio,
    bioFil: input.bioFil ?? null,
    responsibilities: input.responsibilities ?? [],
    term: input.term ?? null,
    portraitUrl: input.portraitUrl ?? null,
    portraitAlt: input.portraitAlt ?? null,
    displayOrder: input.displayOrder ?? 10,
    status: input.status ?? "draft",
    isPlaceholder: false,
    createdAt: input.createdAt || now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("officers").upsert({
      id: record.id,
      full_name: record.fullName,
      position: record.position,
      position_fil: record.positionFil,
      bio: record.bio,
      bio_fil: record.bioFil,
      responsibilities: record.responsibilities,
      term: record.term,
      portrait_url: record.portraitUrl,
      portrait_alt: record.portraitAlt,
      display_order: record.displayOrder,
      status: record.status,
      is_placeholder: false,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  mutateLocalStore((state) => {
    const idx = state.officers.findIndex((o) => o.id === id);
    if (idx >= 0) state.officers[idx] = { ...state.officers[idx], ...record };
    else state.officers.push(record);
  });
  return record;
}

export async function upsertAchievement(
  input: Partial<Achievement> & Pick<Achievement, "title" | "summary" | "category">,
): Promise<Achievement> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const record: Achievement = {
    id,
    title: input.title,
    titleFil: input.titleFil ?? null,
    summary: input.summary,
    summaryFil: input.summaryFil ?? null,
    category: input.category,
    recipientScope: input.recipientScope ?? "BSCE 1A",
    awardedDate: input.awardedDate ?? null,
    supportingContext: input.supportingContext ?? null,
    imageUrl: input.imageUrl ?? null,
    imageAlt: input.imageAlt ?? null,
    featured: Boolean(input.featured),
    status: input.status ?? "draft",
    isPlaceholder: false,
    createdAt: input.createdAt || now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("achievements").upsert({
      id: record.id,
      title: record.title,
      title_fil: record.titleFil,
      summary: record.summary,
      summary_fil: record.summaryFil,
      category: record.category,
      recipient_scope: record.recipientScope,
      awarded_date: record.awardedDate,
      supporting_context: record.supportingContext,
      image_url: record.imageUrl,
      image_alt: record.imageAlt,
      featured: record.featured,
      status: record.status,
      is_placeholder: false,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  mutateLocalStore((state) => {
    const idx = state.achievements.findIndex((x) => x.id === id);
    if (idx >= 0)
      state.achievements[idx] = { ...state.achievements[idx], ...record };
    else state.achievements.unshift(record);
  });
  return record;
}

export async function upsertEvent(
  input: Partial<EventItem> & Pick<EventItem, "title" | "description">,
): Promise<EventItem> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const record: EventItem = {
    id,
    title: input.title,
    titleFil: input.titleFil ?? null,
    description: input.description,
    descriptionFil: input.descriptionFil ?? null,
    eventDateLabel: input.eventDateLabel ?? null,
    location: input.location ?? null,
    coverImageUrl: input.coverImageUrl ?? null,
    coverImageAlt: input.coverImageAlt ?? null,
    featured: Boolean(input.featured),
    status: input.status ?? "draft",
    isPlaceholder: false,
    createdAt: input.createdAt || now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("events").upsert({
      id: record.id,
      title: record.title,
      title_fil: record.titleFil,
      description: record.description,
      description_fil: record.descriptionFil,
      event_date_label: record.eventDateLabel,
      location: record.location,
      cover_image_url: record.coverImageUrl,
      cover_image_alt: record.coverImageAlt,
      featured: record.featured,
      status: record.status,
      is_placeholder: false,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  mutateLocalStore((state) => {
    const idx = state.events.findIndex((x) => x.id === id);
    if (idx >= 0) state.events[idx] = { ...state.events[idx], ...record };
    else state.events.unshift(record);
  });
  return record;
}

export async function upsertGalleryItem(
  input: Partial<GalleryItem> & Pick<GalleryItem, "title" | "altText" | "category">,
): Promise<GalleryItem> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const record: GalleryItem = {
    id,
    title: input.title,
    caption: input.caption ?? null,
    category: input.category,
    imageUrl: input.imageUrl ?? null,
    altText: input.altText,
    consentVerified: Boolean(input.consentVerified),
    capturedDateLabel: input.capturedDateLabel ?? null,
    featured: Boolean(input.featured),
    status: input.status ?? "draft",
    isPlaceholder: false,
    createdAt: input.createdAt || now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("gallery_items").upsert({
      id: record.id,
      title: record.title,
      caption: record.caption,
      category: record.category,
      image_url: record.imageUrl,
      alt_text: record.altText,
      consent_verified: record.consentVerified,
      captured_date_label: record.capturedDateLabel,
      featured: record.featured,
      status: record.status,
      is_placeholder: false,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  mutateLocalStore((state) => {
    const idx = state.gallery.findIndex((x) => x.id === id);
    if (idx >= 0) state.gallery[idx] = { ...state.gallery[idx], ...record };
    else state.gallery.unshift(record);
  });
  return record;
}

export async function upsertSubject(
  input: Partial<SubjectItem> & Pick<SubjectItem, "code" | "title" | "semester" | "description">,
): Promise<SubjectItem> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const record: SubjectItem = {
    id,
    code: input.code,
    title: input.title,
    titleFil: input.titleFil ?? null,
    semester: input.semester,
    units: input.units ?? null,
    description: input.description,
    status: input.status ?? "draft",
    isPlaceholder: false,
    createdAt: input.createdAt || now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("subjects").upsert({
      id: record.id,
      code: record.code,
      title: record.title,
      title_fil: record.titleFil,
      semester: record.semester,
      units: record.units,
      description: record.description,
      status: record.status,
      is_placeholder: false,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  mutateLocalStore((state) => {
    const idx = state.subjects.findIndex((x) => x.id === id);
    if (idx >= 0) state.subjects[idx] = { ...state.subjects[idx], ...record };
    else state.subjects.push(record);
  });
  return record;
}

export async function upsertResource(
  input: Partial<AcademicResource> &
    Pick<AcademicResource, "title" | "description" | "resourceType">,
): Promise<AcademicResource> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const record: AcademicResource = {
    id,
    subjectId: input.subjectId ?? null,
    subjectCode: input.subjectCode ?? null,
    title: input.title,
    description: input.description,
    resourceType: input.resourceType,
    externalUrl: input.externalUrl ?? null,
    fileUrl: input.fileUrl ?? null,
    status: input.status ?? "draft",
    isPlaceholder: false,
    createdAt: input.createdAt || now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("resources").upsert({
      id: record.id,
      subject_id: record.subjectId,
      subject_code: record.subjectCode,
      title: record.title,
      description: record.description,
      resource_type: record.resourceType,
      external_url: record.externalUrl,
      file_url: record.fileUrl,
      status: record.status,
      is_placeholder: false,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  mutateLocalStore((state) => {
    const idx = state.resources.findIndex((x) => x.id === id);
    if (idx >= 0) state.resources[idx] = { ...state.resources[idx], ...record };
    else state.resources.unshift(record);
  });
  return record;
}

export async function upsertBook(
  input: Partial<LibraryBook> &
    Pick<
      LibraryBook,
      "title" | "author" | "subject" | "category" | "description" | "availability" | "format" | "sourceUrl"
    >,
): Promise<LibraryBook> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  const record: LibraryBook = {
    id,
    slug: input.slug || `${slugBase}-${id.slice(0, 6)}`,
    title: input.title,
    author: input.author,
    subject: input.subject,
    category: input.category,
    description: input.description,
    availability: input.availability,
    format: input.format,
    coverUrl: input.coverUrl ?? null,
    coverAlt: input.coverAlt ?? null,
    previewEmbedUrl: input.previewEmbedUrl ?? null,
    previewNotes: input.previewNotes ?? null,
    sourceUrl: input.sourceUrl,
    sourceLabel: input.sourceLabel ?? "External Lawful Source",
    licenseNotes: input.licenseNotes ?? "Verify lawful permission before linking.",
    featured: Boolean(input.featured),
    status: input.status ?? "draft",
    isPlaceholder: false,
    createdAt: input.createdAt || now,
    updatedAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("library_books").upsert({
      id: record.id,
      slug: record.slug,
      title: record.title,
      author: record.author,
      subject: record.subject,
      category: record.category,
      description: record.description,
      availability: record.availability,
      format: record.format,
      cover_url: record.coverUrl,
      cover_alt: record.coverAlt,
      preview_embed_url: record.previewEmbedUrl,
      preview_notes: record.previewNotes,
      source_url: record.sourceUrl,
      source_label: record.sourceLabel,
      license_notes: record.licenseNotes,
      featured: record.featured,
      status: record.status,
      is_placeholder: false,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  mutateLocalStore((state) => {
    const idx = state.books.findIndex((x) => x.id === id);
    if (idx >= 0) state.books[idx] = { ...state.books[idx], ...record };
    else state.books.unshift(record);
  });
  return record;
}

export async function updateFeedbackStatus(
  id: string,
  status: FeedbackStatus,
): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb
      .from("feedback")
      .update({ status, updated_at: now })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  mutateLocalStore((state) => {
    const item = state.feedback.find((f) => f.id === id);
    if (item) {
      item.status = status;
      item.updatedAt = now;
    }
  });
}

export async function addFeedbackReply(input: {
  feedbackId: string;
  message: string;
  sentViaEmail: boolean;
  emailRecipientRedacted: string | null;
  deliveryNote: string;
}): Promise<FeedbackReply> {
  const now = new Date().toISOString();
  const reply: FeedbackReply = {
    id: crypto.randomUUID(),
    feedbackId: input.feedbackId,
    message: input.message,
    sentViaEmail: input.sentViaEmail,
    emailRecipientRedacted: input.emailRecipientRedacted,
    deliveryNote: input.deliveryNote,
    createdAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { error } = await sb.from("feedback_replies").insert({
      id: reply.id,
      feedback_id: reply.feedbackId,
      message: reply.message,
      sent_via_email: reply.sentViaEmail,
      email_recipient_redacted: reply.emailRecipientRedacted,
      delivery_note: reply.deliveryNote,
      created_at: reply.createdAt,
    });
    if (error) throw new Error(error.message);
    return reply;
  }

  mutateLocalStore((state) => {
    state.feedbackReplies.unshift(reply);
  });
  return reply;
}

export async function updateSiteSettings(
  updates: Partial<SiteSettings>,
): Promise<SiteSettings> {
  const now = new Date().toISOString();
  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    const { data: current } = await sb
      .from("site_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    const merged: SiteSettings = {
      ...(current
        ? mapSiteSettings(current as Record<string, unknown>)
        : DEFAULT_SITE_SETTINGS),
      ...updates,
      updatedAt: now,
    };
    const { error } = await sb.from("site_settings").upsert({
      id: merged.id,
      site_title: merged.siteTitle,
      tagline: merged.tagline,
      tagline_fil: merged.taglineFil,
      institution_name: merged.institutionName,
      program_section: merged.programSection,
      about_story: merged.aboutStory,
      about_story_fil: merged.aboutStoryFil,
      mission: merged.mission,
      mission_fil: merged.missionFil,
      vision: merged.vision,
      vision_fil: merged.visionFil,
      core_values: merged.coreValues,
      contact_email: merged.contactEmail,
      contact_office: merged.contactOffice,
      social_links: merged.socialLinks,
      enable_project_showcase: merged.enableProjectShowcase,
      updated_at: merged.updatedAt,
    });
    if (error) throw new Error(error.message);
    return merged;
  }

  return mutateLocalStore((state) => {
    state.settings = {
      ...state.settings,
      ...updates,
      updatedAt: now,
    };
    return state.settings;
  });
}

export async function createManualBackupExport(actorLabel: string) {
  const fullState = await getAdminFullState();
  const now = new Date().toISOString();
  const exportPayload = {
    schemaVersion: "1.0",
    exportedAt: now,
    dataMode: fullState.dataMode,
    note: "Database JSON export only. Uploaded Storage files must be backed up separately.",
    data: {
      settings: fullState.settings,
      notices: fullState.notices,
      officers: fullState.officers,
      achievements: fullState.achievements,
      events: fullState.events,
      gallery: fullState.gallery,
      subjects: fullState.subjects,
      resources: fullState.resources,
      books: fullState.books,
      collections: fullState.collections,
      feedback: fullState.feedback,
    },
  };

  const recordCount =
    fullState.notices.length +
    fullState.officers.length +
    fullState.achievements.length +
    fullState.events.length +
    fullState.gallery.length +
    fullState.subjects.length +
    fullState.resources.length +
    fullState.books.length +
    fullState.collections.length +
    fullState.feedback.length;

  const backupRecord: BackupRecord = {
    id: crypto.randomUUID(),
    backupType: "manual_json_export",
    status: "completed",
    recordCount,
    notes: `Manual JSON export downloaded by ${actorLabel}. Storage objects not included.`,
    createdAt: now,
  };

  if (isSupabaseAdminConfigured()) {
    const sb = getSupabaseAdminClient();
    await sb.from("backup_records").insert({
      id: backupRecord.id,
      backup_type: backupRecord.backupType,
      status: backupRecord.status,
      record_count: backupRecord.recordCount,
      notes: backupRecord.notes,
      created_at: backupRecord.createdAt,
    });
  } else {
    mutateLocalStore((state) => {
      state.backupRecords.unshift(backupRecord);
      state.backupRecords = state.backupRecords.slice(0, 20);
    });
  }

  return { exportPayload, backupRecord };
}
