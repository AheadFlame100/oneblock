export type Language = "en" | "fil";
export type ThemeMode = "light" | "dark";
export type FontScale = "sm" | "md" | "lg";

export type PublicationStatus = "draft" | "published" | "archived";

export type NoticeCategory =
  | "announcement"
  | "reminder"
  | "event"
  | "deadline";

export type NoticeTheme = "ivory" | "gold" | "sage" | "sky" | "terracotta";

export interface NoticePost {
  id: string;
  title: string;
  titleFil?: string | null;
  body: string;
  bodyFil?: string | null;
  category: NoticeCategory;
  colorTheme: NoticeTheme;
  pinned: boolean;
  languageVersion: "en" | "fil" | "both";
  status: PublicationStatus;
  publishedAt: string;
  expiresAt?: string | null;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Officer {
  id: string;
  fullName: string;
  position: string;
  positionFil?: string | null;
  bio: string;
  bioFil?: string | null;
  responsibilities: string[];
  term?: string | null;
  portraitUrl?: string | null;
  portraitAlt?: string | null;
  displayOrder: number;
  status: PublicationStatus;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  titleFil?: string | null;
  summary: string;
  summaryFil?: string | null;
  category: "award" | "competition" | "certification" | "recognition";
  recipientScope: string;
  awardedDate?: string | null;
  supportingContext?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  featured: boolean;
  status: PublicationStatus;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  titleFil?: string | null;
  description: string;
  descriptionFil?: string | null;
  eventDateLabel?: string | null;
  location?: string | null;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
  featured: boolean;
  status: PublicationStatus;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption?: string | null;
  category: "class" | "academic" | "event" | "campus";
  imageUrl?: string | null;
  altText: string;
  consentVerified: boolean;
  capturedDateLabel?: string | null;
  featured: boolean;
  status: PublicationStatus;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectItem {
  id: string;
  code: string;
  title: string;
  titleFil?: string | null;
  semester: string;
  units?: number | null;
  description: string;
  status: PublicationStatus;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicResource {
  id: string;
  subjectId?: string | null;
  subjectCode?: string | null;
  title: string;
  description: string;
  resourceType: "syllabus" | "notes" | "problem_set" | "reference" | "project_showcase";
  externalUrl?: string | null;
  fileUrl?: string | null;
  status: PublicationStatus;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type LibraryCategory =
  | "Civil Engineering"
  | "Engineering Mathematics"
  | "Physics"
  | "Chemistry"
  | "Architecture & Design"
  | "Computer & Technology"
  | "General Education"
  | "Literature & References";

export type LibraryAvailability = "free_full_access" | "preview_only";
export type LibraryFormat = "pdf" | "epub" | "web" | "reference";

export interface LibraryBook {
  id: string;
  slug: string;
  title: string;
  author: string;
  subject: string;
  category: LibraryCategory;
  description: string;
  availability: LibraryAvailability;
  format: LibraryFormat;
  coverUrl?: string | null;
  coverAlt?: string | null;
  previewEmbedUrl?: string | null;
  previewNotes?: string | null;
  sourceUrl: string;
  sourceLabel: string;
  licenseNotes: string;
  featured: boolean;
  status: PublicationStatus;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryCollection {
  id: string;
  slug: string;
  title: string;
  titleFil?: string | null;
  description: string;
  descriptionFil?: string | null;
  bookIds: string[];
  displayOrder: number;
  status: PublicationStatus;
  isPlaceholder?: boolean;
}

export type FeedbackCategory =
  | "suggestion"
  | "correction_report"
  | "general_feedback"
  | "feature_request";

export type FeedbackStatus = "new" | "reviewed" | "resolved";

export interface FeedbackReply {
  id: string;
  feedbackId: string;
  message: string;
  sentViaEmail: boolean;
  emailRecipientRedacted?: string | null;
  deliveryNote: string;
  createdAt: string;
}

export interface FeedbackSubmission {
  id: string;
  senderName?: string | null;
  senderEmail?: string | null;
  category: FeedbackCategory;
  subject: string;
  message: string;
  status: FeedbackStatus;
  replies?: FeedbackReply[];
  createdAt: string;
  updatedAt: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  id: string;
  siteTitle: string;
  tagline: string;
  taglineFil: string;
  institutionName: string;
  programSection: string;
  aboutStory: string;
  aboutStoryFil: string;
  mission: string;
  missionFil: string;
  vision: string;
  visionFil: string;
  coreValues: string[];
  contactEmail: string;
  contactOffice: string;
  socialLinks: SocialLink[];
  enableProjectShowcase: boolean;
  updatedAt: string;
}

export interface AdminSessionInfo {
  id: string;
  deviceLabel: string;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent?: boolean;
}

export interface AdminActivityLog {
  id: string;
  eventType: string;
  actorLabel: string;
  targetType: string;
  targetId?: string | null;
  outcome: "success" | "denied" | "error";
  summary: string;
  createdAt: string;
}

export interface BackupRecord {
  id: string;
  backupType: "manual_json_export";
  status: "completed" | "failed";
  recordCount: number;
  notes: string;
  createdAt: string;
}

export interface PublicSiteData {
  dataMode: "supabase" | "local-preview";
  settings: SiteSettings;
  notices: NoticePost[];
  officers: Officer[];
  achievements: Achievement[];
  events: EventItem[];
  gallery: GalleryItem[];
  subjects: SubjectItem[];
  resources: AcademicResource[];
  books: LibraryBook[];
  collections: LibraryCollection[];
}

export interface SearchResultItem {
  id: string;
  type: "notice" | "officer" | "achievement" | "event" | "resource" | "book";
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
}
