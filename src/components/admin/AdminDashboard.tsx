"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PreviewModal } from "@/components/admin/AdminHelpers";
import {
  AcademicsPanel,
  AchievementsPanel,
  EventsGalleryPanel,
  FeedbackPanel,
  LibraryPanel,
  NoticesPanel,
  OfficersPanel,
  StatusPill,
  type AdminDashboardData,
} from "@/components/admin/AdminSectionPanels";
import { LogoMark } from "@/components/brand/LogoMark";
import { BRAND } from "@/lib/brand";

type SectionKey =
  | "overview"
  | "notices"
  | "officers"
  | "achievements"
  | "events_gallery"
  | "academics"
  | "library"
  | "feedback"
  | "settings"
  | "activity"
  | "backups"
  | "security";

const NAV_ITEMS: { key: SectionKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "notices", label: "Announcements / Notice Wall" },
  { key: "officers", label: "Officers" },
  { key: "achievements", label: "Achievements" },
  { key: "events_gallery", label: "Events & Gallery" },
  { key: "academics", label: "Academics" },
  { key: "library", label: "Online Library" },
  { key: "feedback", label: "Feedback" },
  { key: "settings", label: "Website Settings" },
  { key: "activity", label: "Activity History" },
  { key: "backups", label: "Backup & Recovery" },
  { key: "security", label: "Security / Sessions" },
];

export function AdminDashboard({
  initialData,
  initialCsrfToken,
  logoAvailable,
}: {
  initialData: AdminDashboardData;
  initialCsrfToken: string;
  logoAvailable: boolean;
}) {
  const router = useRouter();
  const [data, setData] = useState<AdminDashboardData>(initialData);
  const [csrfToken, setCsrfToken] = useState(initialCsrfToken);
  const [section, setSection] = useState<SectionKey>("overview");
  const [banner, setBanner] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    subtitle?: string;
    body: string;
    meta?: string;
  } | null>(null);

  // Settings local form state
  const [settingsForm, setSettingsForm] = useState({
    tagline: initialData.settings.tagline,
    taglineFil: initialData.settings.taglineFil,
    aboutStory: initialData.settings.aboutStory,
    aboutStoryFil: initialData.settings.aboutStoryFil,
    mission: initialData.settings.mission,
    vision: initialData.settings.vision,
    contactEmail: initialData.settings.contactEmail,
    contactOffice: initialData.settings.contactOffice,
    enableProjectShowcase: initialData.settings.enableProjectShowcase,
  });

  // Password rotation state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function refreshDashboard() {
    const res = await fetch("/api/admin/dashboard");
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as AdminDashboardData;
      setData(json);
    }
  }

  async function ensureCsrf(): Promise<string> {
    if (csrfToken) return csrfToken;
    const res = await fetch("/api/admin/auth/csrf");
    const json = (await res.json()) as { csrfToken: string };
    setCsrfToken(json.csrfToken);
    return json.csrfToken;
  }

  async function handleSave(
    entity: string,
    payload: Record<string, unknown>,
  ): Promise<boolean> {
    const token = await ensureCsrf();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": token,
      },
      body: JSON.stringify({ entity, payload }),
    });
    const json = (await res.json()) as { error?: string };
    if (res.status === 401) {
      router.push("/admin/login");
      return false;
    }
    if (!res.ok) {
      setBanner(json.error ?? "Failed to save changes.");
      return false;
    }
    setBanner("Saved successfully and logged in Activity History.");
    await refreshDashboard();
    return true;
  }

  async function handleDelete(entity: string, id: string, label: string) {
    if (!window.confirm(`Confirm deletion of "${label}"?`)) return;
    const token = await ensureCsrf();
    const res = await fetch(
      `/api/admin/content?entity=${encodeURIComponent(entity)}&id=${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: { "x-csrf-token": token },
      },
    );
    if (res.ok) {
      setBanner(`Deleted "${label}".`);
      await refreshDashboard();
    } else {
      const json = (await res.json()) as { error?: string };
      setBanner(json.error ?? "Delete failed.");
    }
  }

  async function handleLogout() {
    const token = await ensureCsrf();
    await fetch("/api/admin/auth/logout", {
      method: "POST",
      headers: { "x-csrf-token": token },
    });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleManualBackup() {
    const token = await ensureCsrf();
    const res = await fetch("/api/admin/backup/export", {
      method: "POST",
      headers: { "x-csrf-token": token },
    });
    const json = (await res.json()) as {
      exportPayload?: unknown;
      error?: string;
    };
    if (!res.ok || !json.exportPayload) {
      setBanner(json.error ?? "Backup export failed.");
      return;
    }
    const blob = new Blob([JSON.stringify(json.exportPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `oneblock-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBanner("Manual JSON database export downloaded.");
    await refreshDashboard();
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    const token = await ensureCsrf();
    const res = await fetch("/api/admin/auth/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": token,
      },
      body: JSON.stringify({
        currentPassword,
        newPassword,
        confirmPassword,
      }),
    });
    const json = (await res.json()) as {
      error?: string;
      persistenceNote?: string;
      revokedCount?: number;
    };
    if (!res.ok) {
      setBanner(json.error ?? "Password update failed.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setBanner(
      `${json.persistenceNote ?? "Password updated."} Revoked ${json.revokedCount ?? 0} other session(s).`,
    );
    await refreshDashboard();
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <header className="border-b border-[var(--border-hairline)] bg-[#101D35] text-[#F5F3EE]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LogoMark size={36} hasLogoAsset={logoAvailable} />
            <div>
              <p className="font-editorial text-lg font-bold">
                {BRAND.name} Admin Portal
              </p>
              <p className="font-mono-code text-[11px] text-[#D7B978]">
                Mode: {data.dataMode} · Session: {data.currentSession.id.slice(0, 8)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded border border-white/20 px-3 py-1.5 text-xs hover:border-[#D7B978]"
            >
              View Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded bg-[#D7B978] px-3 py-1.5 text-xs font-semibold text-[#101D35] hover:bg-[#e3ca92]"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="flex gap-1.5 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 lg:flex-col"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setSection(item.key)}
                className={`shrink-0 rounded px-3 py-2 text-left text-xs font-medium transition-colors ${
                  section === item.key
                    ? "bg-[#101D35] text-[#F5F3EE]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="space-y-6 lg:col-span-9">
          {banner ? (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-md border border-[var(--accent-gold)] bg-[var(--bg-accent-subtle)] px-4 py-2.5 text-xs text-[var(--ink-primary)]"
            >
              <span>{banner}</span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          ) : null}

          {section === "overview" ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Notices", data.notices.length],
                  ["Officers", data.officers.length],
                  ["Library Books", data.books.length],
                  ["Private Feedback", data.feedback.length],
                ].map(([label, count]) => (
                  <div
                    key={String(label)}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <p className="font-mono-code text-xs uppercase text-[var(--ink-secondary)]">
                      {label}
                    </p>
                    <p className="mt-1 font-editorial text-3xl font-bold text-[var(--ink-primary)]">
                      {count}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-sm space-y-2">
                <h2 className="font-editorial text-xl font-bold">
                  System & Security Posture
                </h2>
                <p>
                  • Database backend:{" "}
                  <strong>
                    {data.integrations.supabaseConfigured
                      ? "Supabase Connected"
                      : "Local Preview Store (connect Supabase env vars for production persistence)"}
                  </strong>
                </p>
                <p>
                  • Email reply integration:{" "}
                  <strong>
                    {data.integrations.emailProviderConfigured
                      ? "Credentials present"
                      : "Not configured (feedback replies save internally only)"}
                  </strong>
                </p>
                <p>
                  • Automated backups: <strong>Not verified</strong> —{" "}
                  {data.integrations.scheduledBackupsNote}
                </p>
              </div>
            </div>
          ) : null}

          {section === "notices" ? (
            <NoticesPanel
              items={data.notices}
              onSave={handleSave}
              onDelete={handleDelete}
              onPreview={setPreview}
            />
          ) : null}

          {section === "officers" ? (
            <OfficersPanel
              items={data.officers}
              csrfToken={csrfToken}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          ) : null}

          {section === "achievements" ? (
            <AchievementsPanel
              items={data.achievements}
              csrfToken={csrfToken}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          ) : null}

          {section === "events_gallery" ? (
            <EventsGalleryPanel
              events={data.events}
              gallery={data.gallery}
              csrfToken={csrfToken}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          ) : null}

          {section === "academics" ? (
            <AcademicsPanel
              subjects={data.subjects}
              resources={data.resources}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          ) : null}

          {section === "library" ? (
            <LibraryPanel
              books={data.books}
              csrfToken={csrfToken}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          ) : null}

          {section === "feedback" ? (
            <FeedbackPanel
              items={data.feedback}
              emailConfigured={data.integrations.emailProviderConfigured}
              csrfToken={csrfToken}
              onRefresh={refreshDashboard}
              onNotify={setBanner}
            />
          ) : null}

          {section === "settings" ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await handleSave("site_settings", settingsForm);
              }}
              className="space-y-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
            >
              <h2 className="font-editorial text-xl font-bold">
                Website Settings
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={settingsForm.tagline}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, tagline: e.target.value }))
                  }
                  placeholder="Tagline (EN)"
                  className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settingsForm.taglineFil}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      taglineFil: e.target.value,
                    }))
                  }
                  placeholder="Tagline (FIL)"
                  className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={4}
                value={settingsForm.aboutStory}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, aboutStory: e.target.value }))
                }
                placeholder="About Story (EN)"
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={settingsForm.aboutStoryFil}
                onChange={(e) =>
                  setSettingsForm((s) => ({
                    ...s,
                    aboutStoryFil: e.target.value,
                  }))
                }
                placeholder="About Story (FIL)"
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="email"
                  value={settingsForm.contactEmail}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      contactEmail: e.target.value,
                    }))
                  }
                  placeholder="Official Contact Email"
                  className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={settingsForm.contactOffice}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      contactOffice: e.target.value,
                    }))
                  }
                  placeholder="Campus / Office"
                  className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={settingsForm.enableProjectShowcase}
                  onChange={(e) =>
                    setSettingsForm((s) => ({
                      ...s,
                      enableProjectShowcase: e.target.checked,
                    }))
                  }
                />
                <span>Enable Approved Project Showcases on Academics page</span>
              </label>
              <button
                type="submit"
                className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
              >
                Save Website Settings
              </button>
            </form>
          ) : null}

          {section === "activity" ? (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h2 className="font-editorial text-xl font-bold">
                Activity History
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Because authentication uses a shared password, actions are attributed to the shared admin session/device. Secrets and feedback bodies are never logged.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] font-mono-code text-[11px] uppercase text-[var(--ink-secondary)]">
                      <th className="py-2 pr-3">Time</th>
                      <th className="py-2 pr-3">Event</th>
                      <th className="py-2 pr-3">Actor</th>
                      <th className="py-2 pr-3">Outcome</th>
                      <th className="py-2">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {data.activityLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2 pr-3 font-mono-code whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="py-2 pr-3 font-mono-code">
                          {log.eventType}
                        </td>
                        <td className="py-2 pr-3">{log.actorLabel}</td>
                        <td className="py-2 pr-3">
                          <StatusPill status={log.outcome} />
                        </td>
                        <td className="py-2">{log.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {section === "backups" ? (
            <div className="space-y-5">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-3">
                <h2 className="font-editorial text-xl font-bold">
                  Backup & Recovery
                </h2>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  • Scheduled Supabase automated backups / PITR:{" "}
                  <strong>Not active or verified</strong>. Enable and test backups according to your Supabase plan before relying on automated recovery.
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  • Storage media files (portraits, gallery photos, preview PDFs) require a separate sync/backup outside the database JSON export. Store exports securely outside production.
                </p>
                <button
                  type="button"
                  onClick={handleManualBackup}
                  className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
                >
                  Export Database Snapshot (JSON)
                </button>
              </div>

              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                <h3 className="font-semibold text-sm">Manual Export Log</h3>
                {data.backupRecords.length === 0 ? (
                  <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                    No manual exports recorded yet.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2 text-xs">
                    {data.backupRecords.map((b) => (
                      <li
                        key={b.id}
                        className="flex justify-between border-b border-[var(--border-hairline)] pb-2"
                      >
                        <span>
                          {b.notes} ({b.recordCount} records)
                        </span>
                        <span className="font-mono-code text-[var(--ink-secondary)]">
                          {new Date(b.createdAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : null}

          {section === "security" ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-xl font-bold">
                    Active Device Sessions
                  </h2>
                  <button
                    type="button"
                    onClick={async () => {
                      const token = await ensureCsrf();
                      const res = await fetch(
                        "/api/admin/auth/sessions?mode=others",
                        {
                          method: "DELETE",
                          headers: { "x-csrf-token": token },
                        },
                      );
                      if (res.ok) {
                        setBanner("Revoked all other active sessions.");
                        await refreshDashboard();
                      }
                    }}
                    className="rounded border border-[var(--border-strong)] px-2.5 py-1 text-xs"
                  >
                    Revoke Others
                  </button>
                </div>

                <ul className="space-y-2.5 text-xs">
                  {data.sessions.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-3 rounded border border-[var(--border-hairline)] p-3"
                    >
                      <div>
                        <p className="font-semibold">
                          {s.deviceLabel}{" "}
                          {s.isCurrent ? (
                            <span className="font-mono-code text-[var(--accent-gold-strong)]">
                              (Current)
                            </span>
                          ) : null}
                        </p>
                        <p className="font-mono-code text-[11px] text-[var(--ink-secondary)]">
                          Last active: {new Date(s.lastActiveAt).toLocaleString()}
                        </p>
                      </div>
                      {!s.isCurrent ? (
                        <button
                          type="button"
                          onClick={async () => {
                            const token = await ensureCsrf();
                            await fetch(
                              `/api/admin/auth/sessions?id=${encodeURIComponent(s.id)}`,
                              {
                                method: "DELETE",
                                headers: { "x-csrf-token": token },
                              },
                            );
                            await refreshDashboard();
                          }}
                          className="rounded border border-red-700/40 px-2 py-1 text-[11px] text-red-700 dark:text-red-300"
                        >
                          Revoke
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>

              <form
                onSubmit={handlePasswordChange}
                className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <h2 className="font-editorial text-xl font-bold">
                  Change Admin Password
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Changing the shared password immediately revokes all other active device sessions and rotates your current session token.
                </p>
                <input
                  type="password"
                  required
                  placeholder="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={12}
                  placeholder="New Password (min 12 characters)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={12}
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded bg-[#101D35] px-4 py-2 text-xs font-medium text-[#F5F3EE]"
                >
                  Update Password & Revoke Other Sessions
                </button>
              </form>
            </div>
          ) : null}
        </main>
      </div>

      {preview ? (
        <PreviewModal
          title={preview.title}
          subtitle={preview.subtitle}
          body={preview.body}
          meta={preview.meta}
          onClose={() => setPreview(null)}
        />
      ) : null}
    </div>
  );
}
