import type {
  AcademicResource,
  Achievement,
  AdminActivityLog,
  BackupRecord,
  EventItem,
  FeedbackReply,
  FeedbackSubmission,
  GalleryItem,
  LibraryBook,
  LibraryCollection,
  NoticePost,
  Officer,
  SiteSettings,
  SubjectItem,
} from "@/types/oneblock";

type Row = Record<string, unknown>;

const str = (v: unknown, fallback = "") =>
  typeof v === "string" ? v : fallback;
const optStr = (v: unknown) => (typeof v === "string" ? v : null);
const bool = (v: unknown, fallback = false) =>
  typeof v === "boolean" ? v : fallback;
const num = (v: unknown, fallback = 0) =>
  typeof v === "number" ? v : fallback;

export function mapSiteSettings(row: Row): SiteSettings {
  return {
    id: str(row.id, "default"),
    siteTitle: str(row.site_title, "ONEBLOCK"),
    tagline: str(row.tagline),
    taglineFil: str(row.tagline_fil),
    institutionName: str(row.institution_name),
    programSection: str(row.program_section),
    aboutStory: str(row.about_story),
    aboutStoryFil: str(row.about_story_fil),
    mission: str(row.mission),
    missionFil: str(row.mission_fil),
    vision: str(row.vision),
    visionFil: str(row.vision_fil),
    coreValues: Array.isArray(row.core_values)
      ? row.core_values.filter((x): x is string => typeof x === "string")
      : [],
    contactEmail: str(row.contact_email),
    contactOffice: str(row.contact_office),
    socialLinks: Array.isArray(row.social_links)
      ? row.social_links.filter(
          (x): x is { label: string; url: string } =>
            Boolean(x) &&
            typeof x === "object" &&
            typeof (x as Row).label === "string" &&
            typeof (x as Row).url === "string",
        )
      : [],
    enableProjectShowcase: bool(row.enable_project_showcase, true),
    updatedAt: str(row.updated_at, new Date().toISOString()),
  };
}

export function mapNotice(row: Row): NoticePost {
  return {
    id: str(row.id),
    title: str(row.title),
    titleFil: optStr(row.title_fil),
    body: str(row.body),
    bodyFil: optStr(row.body_fil),
    category: str(row.category, "announcement") as NoticePost["category"],
    colorTheme: str(row.color_theme, "ivory") as NoticePost["colorTheme"],
    pinned: bool(row.pinned),
    languageVersion: str(
      row.language_version,
      "both",
    ) as NoticePost["languageVersion"],
    status: str(row.status, "draft") as NoticePost["status"],
    publishedAt: str(row.published_at, new Date().toISOString()),
    expiresAt: optStr(row.expires_at),
    isPlaceholder: bool(row.is_placeholder),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapOfficer(row: Row): Officer {
  return {
    id: str(row.id),
    fullName: str(row.full_name),
    position: str(row.position),
    positionFil: optStr(row.position_fil),
    bio: str(row.bio),
    bioFil: optStr(row.bio_fil),
    responsibilities: Array.isArray(row.responsibilities)
      ? row.responsibilities.filter((x): x is string => typeof x === "string")
      : [],
    term: optStr(row.term),
    portraitUrl: optStr(row.portrait_url),
    portraitAlt: optStr(row.portrait_alt),
    displayOrder: num(row.display_order, 0),
    status: str(row.status, "draft") as Officer["status"],
    isPlaceholder: bool(row.is_placeholder),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapAchievement(row: Row): Achievement {
  return {
    id: str(row.id),
    title: str(row.title),
    titleFil: optStr(row.title_fil),
    summary: str(row.summary),
    summaryFil: optStr(row.summary_fil),
    category: str(row.category, "recognition") as Achievement["category"],
    recipientScope: str(row.recipient_scope, "BSCE 1A"),
    awardedDate: optStr(row.awarded_date),
    supportingContext: optStr(row.supporting_context),
    imageUrl: optStr(row.image_url),
    imageAlt: optStr(row.image_alt),
    featured: bool(row.featured),
    status: str(row.status, "draft") as Achievement["status"],
    isPlaceholder: bool(row.is_placeholder),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapEvent(row: Row): EventItem {
  return {
    id: str(row.id),
    title: str(row.title),
    titleFil: optStr(row.title_fil),
    description: str(row.description),
    descriptionFil: optStr(row.description_fil),
    eventDateLabel: optStr(row.event_date_label),
    location: optStr(row.location),
    coverImageUrl: optStr(row.cover_image_url),
    coverImageAlt: optStr(row.cover_image_alt),
    featured: bool(row.featured),
    status: str(row.status, "draft") as EventItem["status"],
    isPlaceholder: bool(row.is_placeholder),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapGalleryItem(row: Row): GalleryItem {
  return {
    id: str(row.id),
    title: str(row.title),
    caption: optStr(row.caption),
    category: str(row.category, "class") as GalleryItem["category"],
    imageUrl: optStr(row.image_url),
    altText: str(row.alt_text),
    consentVerified: bool(row.consent_verified),
    capturedDateLabel: optStr(row.captured_date_label),
    featured: bool(row.featured),
    status: str(row.status, "draft") as GalleryItem["status"],
    isPlaceholder: bool(row.is_placeholder),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapSubject(row: Row): SubjectItem {
  return {
    id: str(row.id),
    code: str(row.code),
    title: str(row.title),
    titleFil: optStr(row.title_fil),
    semester: str(row.semester),
    units: typeof row.units === "number" ? row.units : null,
    description: str(row.description),
    status: str(row.status, "draft") as SubjectItem["status"],
    isPlaceholder: bool(row.is_placeholder),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapResource(row: Row): AcademicResource {
  return {
    id: str(row.id),
    subjectId: optStr(row.subject_id),
    subjectCode: optStr(row.subject_code),
    title: str(row.title),
    description: str(row.description),
    resourceType: str(
      row.resource_type,
      "reference",
    ) as AcademicResource["resourceType"],
    externalUrl: optStr(row.external_url),
    fileUrl: optStr(row.file_url),
    status: str(row.status, "draft") as AcademicResource["status"],
    isPlaceholder: bool(row.is_placeholder),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapBook(row: Row): LibraryBook {
  return {
    id: str(row.id),
    slug: str(row.slug),
    title: str(row.title),
    author: str(row.author),
    subject: str(row.subject),
    category: str(
      row.category,
      "Civil Engineering",
    ) as LibraryBook["category"],
    description: str(row.description),
    availability: str(
      row.availability,
      "preview_only",
    ) as LibraryBook["availability"],
    format: str(row.format, "web") as LibraryBook["format"],
    coverUrl: optStr(row.cover_url),
    coverAlt: optStr(row.cover_alt),
    previewEmbedUrl: optStr(row.preview_embed_url),
    previewNotes: optStr(row.preview_notes),
    sourceUrl: str(row.source_url),
    sourceLabel: str(row.source_label),
    licenseNotes: str(row.license_notes),
    featured: bool(row.featured),
    status: str(row.status, "draft") as LibraryBook["status"],
    isPlaceholder: bool(row.is_placeholder),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapCollection(
  row: Row,
  bookLinks: { collection_id: string; book_id: string }[],
): LibraryCollection {
  const id = str(row.id);
  return {
    id,
    slug: str(row.slug),
    title: str(row.title),
    titleFil: optStr(row.title_fil),
    description: str(row.description),
    descriptionFil: optStr(row.description_fil),
    bookIds: bookLinks
      .filter((link) => link.collection_id === id)
      .map((link) => link.book_id),
    displayOrder: num(row.display_order, 0),
    status: str(row.status, "draft") as LibraryCollection["status"],
    isPlaceholder: bool(row.is_placeholder),
  };
}

export function mapFeedback(row: Row, replies: FeedbackReply[]): FeedbackSubmission {
  const id = str(row.id);
  return {
    id,
    senderName: optStr(row.sender_name),
    senderEmail: optStr(row.sender_email),
    category: str(
      row.category,
      "general_feedback",
    ) as FeedbackSubmission["category"],
    subject: str(row.subject),
    message: str(row.message),
    status: str(row.status, "new") as FeedbackSubmission["status"],
    replies: replies.filter((r) => r.feedbackId === id),
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapFeedbackReply(row: Row): FeedbackReply {
  return {
    id: str(row.id),
    feedbackId: str(row.feedback_id),
    message: str(row.message),
    sentViaEmail: bool(row.sent_via_email),
    emailRecipientRedacted: optStr(row.email_recipient_redacted),
    deliveryNote: str(row.delivery_note),
    createdAt: str(row.created_at),
  };
}

export function mapActivityLog(row: Row): AdminActivityLog {
  return {
    id: str(row.id),
    eventType: str(row.event_type),
    actorLabel: str(row.actor_label),
    targetType: str(row.target_type),
    targetId: optStr(row.target_id),
    outcome: str(row.outcome, "success") as AdminActivityLog["outcome"],
    summary: str(row.summary),
    createdAt: str(row.created_at),
  };
}

export function mapBackupRecord(row: Row): BackupRecord {
  return {
    id: str(row.id),
    backupType: "manual_json_export",
    status: str(row.status, "completed") as BackupRecord["status"],
    recordCount: num(row.record_count, 0),
    notes: str(row.notes),
    createdAt: str(row.created_at),
  };
}
