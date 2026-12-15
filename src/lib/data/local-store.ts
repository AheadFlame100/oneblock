import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_SITE_SETTINGS,
  PLACEHOLDER_ACHIEVEMENTS,
  PLACEHOLDER_BOOKS,
  PLACEHOLDER_COLLECTIONS,
  PLACEHOLDER_EVENTS,
  PLACEHOLDER_GALLERY,
  PLACEHOLDER_NOTICES,
  PLACEHOLDER_OFFICERS,
  PLACEHOLDER_RESOURCES,
  PLACEHOLDER_SUBJECTS,
} from "@/lib/data/seed-placeholders";
import type {
  AcademicResource,
  Achievement,
  AdminActivityLog,
  AdminSessionInfo,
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

export interface StoredAdminSession extends AdminSessionInfo {
  tokenHash: string;
}

export interface LoginAttemptBucket {
  key: string;
  consecutiveFailures: number;
  lockedUntil: string | null;
  updatedAt: string;
}

export interface RateLimitBucket {
  key: string;
  count: number;
  windowStart: string;
}

export interface LocalStoreState {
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
  feedback: FeedbackSubmission[];
  feedbackReplies: FeedbackReply[];
  adminSessions: StoredAdminSession[];
  adminLoginAttempts: LoginAttemptBucket[];
  adminActivityLogs: AdminActivityLog[];
  backupRecords: BackupRecord[];
  rateLimitBuckets: RateLimitBucket[];
  adminPasswordHashOverride: string | null;
}

function createInitialState(): LocalStoreState {
  return {
    settings: structuredClone(DEFAULT_SITE_SETTINGS),
    notices: structuredClone(PLACEHOLDER_NOTICES),
    officers: structuredClone(PLACEHOLDER_OFFICERS),
    achievements: structuredClone(PLACEHOLDER_ACHIEVEMENTS),
    events: structuredClone(PLACEHOLDER_EVENTS),
    gallery: structuredClone(PLACEHOLDER_GALLERY),
    subjects: structuredClone(PLACEHOLDER_SUBJECTS),
    resources: structuredClone(PLACEHOLDER_RESOURCES),
    books: structuredClone(PLACEHOLDER_BOOKS),
    collections: structuredClone(PLACEHOLDER_COLLECTIONS),
    feedback: [],
    feedbackReplies: [],
    adminSessions: [],
    adminLoginAttempts: [],
    adminActivityLogs: [],
    backupRecords: [],
    rateLimitBuckets: [],
    adminPasswordHashOverride: null,
  };
}

let memoryFallbackState: LocalStoreState | null = null;

function getStoreFilePath(): string {
  return path.join(process.cwd(), ".oneblock-local", "store.json");
}

export function readLocalStore(): LocalStoreState {
  const filePath = getStoreFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
      return {
        ...createInitialState(),
        ...parsed,
      };
    }
  } catch {
    // Fall back to memory state if filesystem is unavailable.
  }

  if (!memoryFallbackState) {
    memoryFallbackState = createInitialState();
    writeLocalStore(memoryFallbackState);
  }
  return memoryFallbackState;
}

export function writeLocalStore(nextState: LocalStoreState): void {
  memoryFallbackState = nextState;
  const filePath = getStoreFilePath();
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(nextState, null, 2), "utf8");
  } catch {
    // Read-only filesystems keep in-memory state for the running process.
  }
}

export function mutateLocalStore<T>(
  mutator: (state: LocalStoreState) => T,
): T {
  const state = readLocalStore();
  const result = mutator(state);
  writeLocalStore(state);
  return result;
}
