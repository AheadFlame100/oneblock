"use client";

import { useState, type FormEvent } from "react";
import { UploadAssetInput } from "@/components/admin/AdminHelpers";
import { LIBRARY_CATEGORIES } from "@/lib/brand";
import type {
  AcademicResource,
  Achievement,
  AdminActivityLog,
  AdminSessionInfo,
  BackupRecord,
  EventItem,
  FeedbackStatus,
  FeedbackSubmission,
  GalleryItem,
  LibraryAvailability,
  LibraryBook,
  LibraryCategory,
  LibraryFormat,
  NoticeCategory,
  NoticePost,
  NoticeTheme,
  Officer,
  PublicationStatus,
  SiteSettings,
  SubjectItem,
} from "@/types/oneblock";

export interface AdminDashboardData {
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
  feedback: FeedbackSubmission[];
  activityLogs: AdminActivityLog[];
  backupRecords: BackupRecord[];
  currentSession: AdminSessionInfo;
  sessions: AdminSessionInfo[];
  integrations: {
    supabaseConfigured: boolean;
    emailProviderConfigured: boolean;
    scheduledBackupsVerified: boolean;
    scheduledBackupsNote: string;
  };
}

export type SaveFn = (
  entity: string,
  payload: Record<string, unknown>,
) => Promise<boolean>;

export type DeleteFn = (entity: string, id: string, label: string) => Promise<void>;

export type PreviewFn = (data: {
  title: string;
  subtitle?: string;
  body: string;
  meta?: string;
}) => void;

export function StatusPill({ status }: { status: PublicationStatus | string }) {
  const style =
    status === "published" || status === "resolved" || status === "success"
      ? "bg-emerald-900/15 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"
      : status === "draft" || status === "reviewed"
        ? "bg-amber-900/15 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200"
        : "bg-slate-500/15 text-[var(--ink-secondary)]";
  return (
    <span className={`rounded px-2 py-0.5 font-mono-code text-[11px] uppercase ${style}`}>
      {status}
    </span>
  );
}

export function NoticesPanel({
  items,
  onSave,
  onDelete,
  onPreview,
}: {
  items: NoticePost[];
  onSave: SaveFn;
  onDelete: DeleteFn;
  onPreview: PreviewFn;
}) {
  const [editingId, setEditingId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [titleFil, setTitleFil] = useState("");
  const [body, setBody] = useState("");
  const [bodyFil, setBodyFil] = useState("");
  const [category, setCategory] = useState<NoticeCategory>("announcement");
  const [colorTheme, setColorTheme] = useState<NoticeTheme>("ivory");
  const [pinned, setPinned] = useState(false);
  const [status, setStatus] = useState<PublicationStatus>("published");
  const [expiresAt, setExpiresAt] = useState("");

  function loadItem(n: NoticePost) {
    setEditingId(n.id);
    setTitle(n.title);
    setTitleFil(n.titleFil ?? "");
    setBody(n.body);
    setBodyFil(n.bodyFil ?? "");
    setCategory(n.category);
    setColorTheme(n.colorTheme);
    setPinned(n.pinned);
    setStatus(n.status);
    setExpiresAt(n.expiresAt ? n.expiresAt.slice(0, 10) : "");
  }

  function reset() {
    setEditingId("");
    setTitle("");
    setTitleFil("");
    setBody("");
    setBodyFil("");
    setCategory("announcement");
    setColorTheme("ivory");
    setPinned(false);
    setStatus("published");
    setExpiresAt("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = await onSave("notice_posts", {
      id: editingId || undefined,
      title,
      titleFil: titleFil || null,
      body,
      bodyFil: bodyFil || null,
      category,
      colorTheme,
      pinned,
      status,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
    });
    if (ok) reset();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <h2 className="font-editorial text-xl font-bold text-[var(--ink-primary)]">
          {editingId ? "Edit Notice" : "Create Notice / Announcement"}
        </h2>
        <input
          type="text"
          required
          placeholder="Title (English) *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Title (Filipino, optional)"
          value={titleFil}
          onChange={(e) => setTitleFil(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={4}
          placeholder="Notice content (English) *"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          placeholder="Notice content (Filipino, optional)"
          value={bodyFil}
          onChange={(e) => setBodyFil(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as NoticeCategory)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
          >
            <option value="announcement">Announcement</option>
            <option value="reminder">Reminder</option>
            <option value="event">Event</option>
            <option value="deadline">Deadline</option>
          </select>
          <select
            value={colorTheme}
            onChange={(e) => setColorTheme(e.target.value as NoticeTheme)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
          >
            <option value="ivory">Ivory Paper</option>
            <option value="gold">Academic Gold</option>
            <option value="sage">Sage Note</option>
            <option value="sky">Sky Blueprint</option>
            <option value="terracotta">Terracotta</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PublicationStatus)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
          >
            <option value="published">Published (Immediate)</option>
            <option value="draft">Draft (Hidden)</option>
            <option value="archived">Archived</option>
          </select>
          <input
            type="date"
            aria-label="Optional expiry date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
          />
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-[var(--ink-primary)]">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
          />
          <span>Pin to top of Notice Wall</span>
        </label>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="submit"
            className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
          >
            {editingId ? "Update Notice" : "Save Notice"}
          </button>
          <button
            type="button"
            onClick={() =>
              onPreview({
                title: title || "Untitled Notice",
                subtitle: `${category} · ${colorTheme} · ${status}`,
                body: body || "No content entered yet.",
                meta: pinned ? "Pinned note" : undefined,
              })
            }
            className="rounded border border-[var(--border-strong)] px-3 py-2 text-xs font-medium"
          >
            Preview
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={reset}
              className="rounded border border-[var(--border-hairline)] px-3 py-2 text-xs"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {items.map((n) => (
          <div
            key={n.id}
            className="flex flex-col justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-start"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={n.status} />
                <span className="font-mono-code text-[11px] uppercase text-[var(--accent-gold-strong)]">
                  {n.category} {n.pinned ? "· PINNED" : ""}
                </span>
              </div>
              <p className="mt-1.5 font-semibold text-[var(--ink-primary)]">
                {n.title}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                {n.body}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => loadItem(n)}
                className="rounded border border-[var(--border-hairline)] px-2.5 py-1 text-xs"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() =>
                  onSave("notice_posts", {
                    ...n,
                    status: n.status === "published" ? "draft" : "published",
                  })
                }
                className="rounded border border-[var(--border-hairline)] px-2.5 py-1 text-xs"
              >
                {n.status === "published" ? "Unpublish" : "Publish"}
              </button>
              <button
                type="button"
                onClick={() => onDelete("notice_posts", n.id, n.title)}
                className="rounded border border-red-700/40 px-2.5 py-1 text-xs text-red-700 dark:text-red-300"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OfficersPanel({
  items,
  csrfToken,
  onSave,
  onDelete,
}: {
  items: Officer[];
  csrfToken: string;
  onSave: SaveFn;
  onDelete: DeleteFn;
}) {
  const [editingId, setEditingId] = useState("");
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [bio, setBio] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [term, setTerm] = useState("");
  const [portraitUrl, setPortraitUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [status, setStatus] = useState<PublicationStatus>("published");

  function load(o: Officer) {
    setEditingId(o.id);
    setFullName(o.fullName);
    setPosition(o.position);
    setBio(o.bio);
    setResponsibilities(o.responsibilities.join("\n"));
    setTerm(o.term ?? "");
    setPortraitUrl(o.portraitUrl ?? "");
    setDisplayOrder(o.displayOrder);
    setStatus(o.status);
  }

  function reset() {
    setEditingId("");
    setFullName("");
    setPosition("");
    setBio("");
    setResponsibilities("");
    setTerm("");
    setPortraitUrl("");
    setDisplayOrder(1);
    setStatus("published");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const ok = await onSave("officers", {
      id: editingId || undefined,
      fullName,
      position,
      bio,
      responsibilities,
      term: term || null,
      portraitUrl: portraitUrl || null,
      displayOrder,
      status,
    });
    if (ok) reset();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={submit}
        className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <h2 className="font-editorial text-xl font-bold">
          {editingId ? "Edit Officer" : "Add Official Class Officer"}
        </h2>
        <input
          type="text"
          required
          placeholder="Full Name *"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <input
          type="text"
          required
          placeholder="Official Position *"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={3}
          placeholder="Short Biography *"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          placeholder="Responsibilities (one per line)"
          value={responsibilities}
          onChange={(e) => setResponsibilities(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Term (e.g. AY 2026–2027)"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
          <input
            type="number"
            min={1}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value) || 1)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
        </div>
        <UploadAssetInput
          label="Approved Officer Portrait"
          kind="image"
          csrfToken={csrfToken}
          value={portraitUrl}
          onChange={setPortraitUrl}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as PublicationStatus)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        >
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
          >
            {editingId ? "Update Officer" : "Save Officer"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={reset}
              className="rounded border border-[var(--border-hairline)] px-3 py-2 text-xs"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {items.map((o) => (
          <div
            key={o.id}
            className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <StatusPill status={o.status} />
                <span className="font-mono-code text-xs text-[var(--accent-gold-strong)]">
                  #{o.displayOrder} · {o.position}
                </span>
              </div>
              <p className="mt-1 font-semibold">{o.fullName}</p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">{o.bio}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={() => load(o)}
                className="rounded border border-[var(--border-hairline)] px-2.5 py-1 text-xs"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete("officers", o.id, o.fullName)}
                className="rounded border border-red-700/40 px-2.5 py-1 text-xs text-red-700 dark:text-red-300"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AchievementsPanel({
  items,
  csrfToken,
  onSave,
  onDelete,
}: {
  items: Achievement[];
  csrfToken: string;
  onSave: SaveFn;
  onDelete: DeleteFn;
}) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState<Achievement["category"]>("award");
  const [recipientScope, setRecipientScope] = useState("BSCE 1A");
  const [awardedDate, setAwardedDate] = useState("");
  const [supportingContext, setSupportingContext] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState<PublicationStatus>("published");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const ok = await onSave("achievements", {
      title,
      summary,
      category,
      recipientScope,
      awardedDate: awardedDate || null,
      supportingContext: supportingContext || null,
      imageUrl: imageUrl || null,
      status,
    });
    if (ok) {
      setTitle("");
      setSummary("");
      setAwardedDate("");
      setSupportingContext("");
      setImageUrl("");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={submit}
        className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <h2 className="font-editorial text-xl font-bold">Add Achievement</h2>
        <input
          type="text"
          required
          placeholder="Verified Achievement Title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={3}
          placeholder="Summary & context *"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as Achievement["category"])
            }
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
          >
            <option value="award">Award</option>
            <option value="competition">Competition</option>
            <option value="certification">Certification</option>
            <option value="recognition">Recognition</option>
          </select>
          <input
            type="text"
            placeholder="Awarded Date (verified)"
            value={awardedDate}
            onChange={(e) => setAwardedDate(e.target.value)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
          />
        </div>
        <input
          type="text"
          placeholder="Recipient scope (e.g. BSCE 1A)"
          value={recipientScope}
          onChange={(e) => setRecipientScope(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />
        <input
          type="text"
          placeholder="Supporting context / organizer"
          value={supportingContext}
          onChange={(e) => setSupportingContext(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />
        <UploadAssetInput
          label="Certificate / Photo (optional)"
          kind="image"
          csrfToken={csrfToken}
          value={imageUrl}
          onChange={setImageUrl}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as PublicationStatus)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        >
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button
          type="submit"
          className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
        >
          Save Achievement
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {items.map((a) => (
          <div
            key={a.id}
            className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <StatusPill status={a.status} />
                <span className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                  {a.category}
                </span>
              </div>
              <p className="mt-1 font-semibold">{a.title}</p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {a.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDelete("achievements", a.id, a.title)}
              className="rounded border border-red-700/40 px-2.5 py-1 text-xs text-red-700 dark:text-red-300"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsGalleryPanel({
  events,
  gallery,
  csrfToken,
  onSave,
  onDelete,
}: {
  events: EventItem[];
  gallery: GalleryItem[];
  csrfToken: string;
  onSave: SaveFn;
  onDelete: DeleteFn;
}) {
  const [evTitle, setEvTitle] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evDate, setEvDate] = useState("");
  const [evLoc, setEvLoc] = useState("BPSU Main Campus");
  const [evCover, setEvCover] = useState("");

  const [galTitle, setGalTitle] = useState("");
  const [galCaption, setGalCaption] = useState("");
  const [galCat, setGalCat] = useState<GalleryItem["category"]>("class");
  const [galAlt, setGalAlt] = useState("");
  const [galUrl, setGalUrl] = useState("");
  const [consentVerified, setConsentVerified] = useState(false);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await onSave("events", {
              title: evTitle,
              description: evDesc,
              eventDateLabel: evDate || null,
              location: evLoc || null,
              coverImageUrl: evCover || null,
              status: "published",
            });
            if (ok) {
              setEvTitle("");
              setEvDesc("");
              setEvDate("");
              setEvCover("");
            }
          }}
          className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
        >
          <h2 className="font-editorial text-xl font-bold">Add Event / Activity</h2>
          <input
            type="text"
            required
            placeholder="Event Title *"
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Event description & documentation *"
            value={evDesc}
            onChange={(e) => setEvDesc(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Date label"
              value={evDate}
              onChange={(e) => setEvDate(e.target.value)}
              className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Location"
              value={evLoc}
              onChange={(e) => setEvLoc(e.target.value)}
              className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
          </div>
          <UploadAssetInput
            label="Event Cover Photo"
            kind="image"
            csrfToken={csrfToken}
            value={evCover}
            onChange={setEvCover}
          />
          <button
            type="submit"
            className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
          >
            Publish Event
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            >
              <div>
                <StatusPill status={ev.status} />
                <p className="mt-1 font-semibold">{ev.title}</p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  {ev.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDelete("events", ev.id, ev.title)}
                className="rounded border border-red-700/40 px-2.5 py-1 text-xs text-red-700 dark:text-red-300"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 border-t border-[var(--border-hairline)] pt-8 lg:grid-cols-12">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await onSave("gallery_items", {
              title: galTitle,
              caption: galCaption || null,
              category: galCat,
              altText: galAlt,
              imageUrl: galUrl || null,
              consentVerified,
              status: "published",
            });
            if (ok) {
              setGalTitle("");
              setGalCaption("");
              setGalAlt("");
              setGalUrl("");
              setConsentVerified(false);
            }
          }}
          className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
        >
          <h2 className="font-editorial text-xl font-bold">Add Gallery Photo</h2>
          <input
            type="text"
            required
            placeholder="Photo Title *"
            value={galTitle}
            onChange={(e) => setGalTitle(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Descriptive Alt Text (Accessibility) *"
            value={galAlt}
            onChange={(e) => setGalAlt(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Caption (optional)"
            value={galCaption}
            onChange={(e) => setGalCaption(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
          <select
            value={galCat}
            onChange={(e) => setGalCat(e.target.value as GalleryItem["category"])}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          >
            <option value="class">Class</option>
            <option value="academic">Academic</option>
            <option value="event">Event</option>
            <option value="campus">Campus</option>
          </select>
          <UploadAssetInput
            label="Approved Image"
            kind="image"
            csrfToken={csrfToken}
            value={galUrl}
            onChange={setGalUrl}
          />
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={consentVerified}
              onChange={(e) => setConsentVerified(e.target.checked)}
            />
            <span>Consent verified for identifiable students</span>
          </label>
          <button
            type="submit"
            className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
          >
            Publish Photo
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {gallery.map((g) => (
            <div
              key={g.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            >
              <div>
                <StatusPill status={g.status} />
                <p className="mt-1 font-semibold">{g.title}</p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Alt: {g.altText}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDelete("gallery_items", g.id, g.title)}
                className="rounded border border-red-700/40 px-2.5 py-1 text-xs text-red-700 dark:text-red-300"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AcademicsPanel({
  subjects,
  resources,
  onSave,
  onDelete,
}: {
  subjects: SubjectItem[];
  resources: AcademicResource[];
  onSave: SaveFn;
  onDelete: DeleteFn;
}) {
  const [code, setCode] = useState("");
  const [sTitle, setSTitle] = useState("");
  const [semester, setSemester] = useState("1st Year · 1st Semester");
  const [sDesc, setSDesc] = useState("");

  const [rTitle, setRTitle] = useState("");
  const [rCode, setRCode] = useState("");
  const [rType, setRType] = useState<AcademicResource["resourceType"]>("reference");
  const [rUrl, setRUrl] = useState("");
  const [rDesc, setRDesc] = useState("");

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await onSave("subjects", {
              code,
              title: sTitle,
              semester,
              description: sDesc,
              status: "published",
            });
            if (ok) {
              setCode("");
              setSTitle("");
              setSDesc("");
            }
          }}
          className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
        >
          <h2 className="font-editorial text-xl font-bold">Add Subject</h2>
          <input
            type="text"
            required
            placeholder="Course Code (e.g. CEOR 0112) *"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Subject Title *"
            value={sTitle}
            onChange={(e) => setSTitle(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Semester *"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Description *"
            value={sDesc}
            onChange={(e) => setSDesc(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
          >
            Save Subject
          </button>
        </form>

        <div className="space-y-2.5 lg:col-span-7">
          {subjects.map((s) => (
            <div
              key={s.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            >
              <div>
                <p className="font-mono-code text-xs text-[var(--accent-gold-strong)]">
                  {s.code} · {s.semester}
                </p>
                <p className="font-semibold">{s.title}</p>
              </div>
              <button
                type="button"
                onClick={() => onDelete("subjects", s.id, s.code)}
                className="rounded border border-red-700/40 px-2.5 py-1 text-xs text-red-700 dark:text-red-300"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 border-t border-[var(--border-hairline)] pt-8 lg:grid-cols-12">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await onSave("resources", {
              subjectCode: rCode || null,
              title: rTitle,
              resourceType: rType,
              externalUrl: rUrl || null,
              description: rDesc,
              status: "published",
            });
            if (ok) {
              setRTitle("");
              setRCode("");
              setRUrl("");
              setRDesc("");
            }
          }}
          className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
        >
          <h2 className="font-editorial text-xl font-bold">Add Study Resource</h2>
          <input
            type="text"
            required
            placeholder="Resource Title *"
            value={rTitle}
            onChange={(e) => setRTitle(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Subject Code"
              value={rCode}
              onChange={(e) => setRCode(e.target.value)}
              className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <select
              value={rType}
              onChange={(e) =>
                setRType(e.target.value as AcademicResource["resourceType"])
              }
              className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
            >
              <option value="reference">Reference</option>
              <option value="syllabus">Syllabus</option>
              <option value="notes">Notes</option>
              <option value="problem_set">Problem Set</option>
              <option value="project_showcase">Project Showcase</option>
            </select>
          </div>
          <input
            type="url"
            placeholder="External URL (https://...)"
            value={rUrl}
            onChange={(e) => setRUrl(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Description *"
            value={rDesc}
            onChange={(e) => setRDesc(e.target.value)}
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
          >
            Save Resource
          </button>
        </form>

        <div className="space-y-2.5 lg:col-span-7">
          {resources.map((r) => (
            <div
              key={r.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            >
              <div>
                <p className="font-mono-code text-xs text-[var(--accent-gold-strong)]">
                  {r.subjectCode ?? "General"} · {r.resourceType}
                </p>
                <p className="font-semibold">{r.title}</p>
              </div>
              <button
                type="button"
                onClick={() => onDelete("resources", r.id, r.title)}
                className="rounded border border-red-700/40 px-2.5 py-1 text-xs text-red-700 dark:text-red-300"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LibraryPanel({
  books,
  csrfToken,
  onSave,
  onDelete,
}: {
  books: LibraryBook[];
  csrfToken: string;
  onSave: SaveFn;
  onDelete: DeleteFn;
}) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<LibraryCategory>("Civil Engineering");
  const [availability, setAvailability] =
    useState<LibraryAvailability>("free_full_access");
  const [format, setFormat] = useState<LibraryFormat>("web");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [licenseNotes, setLicenseNotes] = useState("");
  const [description, setDescription] = useState("");
  const [previewEmbedUrl, setPreviewEmbedUrl] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await onSave("library_books", {
            title,
            author,
            subject,
            category,
            availability,
            format,
            sourceUrl,
            sourceLabel: sourceLabel || "Lawful External Source",
            licenseNotes: licenseNotes || "Verified lawful source",
            description,
            previewEmbedUrl: previewEmbedUrl || null,
            status: "published",
          });
          if (ok) {
            setTitle("");
            setAuthor("");
            setSubject("");
            setSourceUrl("");
            setSourceLabel("");
            setLicenseNotes("");
            setDescription("");
            setPreviewEmbedUrl("");
          }
        }}
        className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-5"
      >
        <h2 className="font-editorial text-xl font-bold">Add Library Book</h2>
        <input
          type="text"
          required
          placeholder="Book / Resource Title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            required
            placeholder="Author / Publisher *"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Subject *"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as LibraryCategory)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        >
          {LIBRARY_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={availability}
            onChange={(e) =>
              setAvailability(e.target.value as LibraryAvailability)
            }
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
          >
            <option value="free_full_access">Free Full Access</option>
            <option value="preview_only">Preview Only</option>
          </select>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as LibraryFormat)}
            className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
          >
            <option value="web">Web</option>
            <option value="pdf">PDF</option>
            <option value="epub">EPUB</option>
            <option value="reference">Reference</option>
          </select>
        </div>
        <input
          type="url"
          required
          placeholder="Lawful External Source URL (https://...) *"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />
        <input
          type="text"
          placeholder="Source Label & License Notes"
          value={licenseNotes}
          onChange={(e) => setLicenseNotes(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
        />
        <textarea
          required
          rows={3}
          placeholder="Book description *"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
        <UploadAssetInput
          label="Permitted Preview PDF (only if legally allowed)"
          kind="preview_pdf"
          csrfToken={csrfToken}
          value={previewEmbedUrl}
          onChange={setPreviewEmbedUrl}
        />
        <button
          type="submit"
          className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
        >
          Save Library Entry
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {books.map((b) => (
          <div
            key={b.id}
            className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={b.status} />
                <span className="font-mono-code text-[11px] text-[var(--accent-gold-strong)]">
                  {b.category} · {b.availability}
                </span>
              </div>
              <p className="mt-1 font-semibold">{b.title}</p>
              <p className="text-xs text-[var(--ink-secondary)]">
                {b.author} · {b.sourceLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDelete("library_books", b.id, b.title)}
              className="rounded border border-red-700/40 px-2.5 py-1 text-xs text-red-700 dark:text-red-300"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FeedbackPanel({
  items,
  emailConfigured,
  csrfToken,
  onRefresh,
  onNotify,
}: {
  items: FeedbackSubmission[];
  emailConfigured: boolean;
  csrfToken: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | FeedbackStatus>("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const visible =
    filter === "all" ? items : items.filter((f) => f.status === filter);

  async function updateStatus(id: string, status: FeedbackStatus) {
    const res = await fetch("/api/admin/feedback", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      onNotify(`Feedback marked ${status}.`);
      await onRefresh();
    }
  }

  async function sendReply(item: FeedbackSubmission) {
    const replyMessage = (replyDrafts[item.id] ?? "").trim();
    if (!replyMessage) return;
    const res = await fetch("/api/admin/feedback", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify({
        id: item.id,
        replyMessage,
        recipientEmail: item.senderEmail ?? "",
      }),
    });
    const json = (await res.json()) as {
      reply?: { deliveryNote: string };
      error?: string;
    };
    if (res.ok) {
      setReplyDrafts((prev) => ({ ...prev, [item.id]: "" }));
      onNotify(json.reply?.deliveryNote ?? "Reply recorded.");
      await onRefresh();
    } else {
      onNotify(json.error ?? "Failed to record reply.");
    }
  }

  async function removeSpam(id: string) {
    if (!window.confirm("Delete this private feedback submission?")) return;
    const res = await fetch(
      `/api/admin/feedback?id=${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: { "x-csrf-token": csrfToken },
      },
    );
    if (res.ok) {
      onNotify("Feedback deleted.");
      await onRefresh();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="flex gap-2">
          {(["all", "new", "reviewed", "resolved"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded border px-3 py-1 text-xs uppercase ${
                filter === s
                  ? "border-[var(--accent-gold)] bg-[#101D35] text-[#F5F3EE]"
                  : "border-[var(--border-hairline)] text-[var(--ink-secondary)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <p className="font-mono-code text-xs text-[var(--ink-secondary)]">
          Email Provider:{" "}
          {emailConfigured
            ? "Env credentials present (verify outbound adapter)"
            : "Not configured (replies saved internally only)"}
        </p>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--ink-secondary)]">
          No feedback submissions in this view.
        </p>
      ) : (
        <div className="space-y-4">
          {visible.map((item) => (
            <article
              key={item.id}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={item.status} />
                  <span className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                    {item.category.replace("_", " ")}
                  </span>
                  <span className="text-xs text-[var(--ink-secondary)]">
                    From: {item.senderName || "Anonymous"}
                    {item.senderEmail ? ` (${item.senderEmail})` : ""}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["new", "reviewed", "resolved"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateStatus(item.id, st)}
                      className="rounded border border-[var(--border-hairline)] px-2 py-1 text-[11px] uppercase"
                    >
                      Mark {st}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => removeSpam(item.id)}
                    className="rounded border border-red-700/40 px-2 py-1 text-[11px] text-red-700 dark:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <h3 className="mt-3 font-semibold text-[var(--ink-primary)]">
                {item.subject}
              </h3>
              <p className="mt-1 whitespace-pre-line text-sm text-[var(--ink-secondary)]">
                {item.message}
              </p>

              {item.replies && item.replies.length > 0 ? (
                <div className="mt-4 space-y-2 border-t border-[var(--border-hairline)] pt-3">
                  {item.replies.map((r) => (
                    <div
                      key={r.id}
                      className="rounded bg-[var(--bg-canvas)] p-3 text-xs"
                    >
                      <p className="text-[var(--ink-primary)]">{r.message}</p>
                      <p className="mt-1 font-mono-code text-[11px] text-[var(--ink-secondary)]">
                        {r.deliveryNote} ·{" "}
                        {new Date(r.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={replyDrafts[item.id] ?? ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [item.id]: e.target.value,
                    }))
                  }
                  placeholder="Record internal admin note or email reply..."
                  className="flex-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => sendReply(item)}
                  className="rounded bg-[#101D35] px-3 py-1.5 text-xs font-medium text-[#F5F3EE]"
                >
                  Save Note
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
