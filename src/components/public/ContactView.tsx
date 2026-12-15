"use client";

import { useState, type FormEvent } from "react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { PageHeader } from "@/components/ui/PageHeader";
import type { FeedbackCategory, PublicSiteData } from "@/types/oneblock";

export function ContactView({ data }: { data: PublicSiteData }) {
  const { t } = usePreferences();

  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [category, setCategory] = useState<FeedbackCategory>("suggestion");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatusMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderEmail,
          category,
          subject,
          message,
          website: websiteHoneypot,
        }),
      });
      const json = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setStatusMessage({
          type: "error",
          text: json.error ?? "Unable to submit feedback.",
        });
      } else {
        setStatusMessage({
          type: "success",
          text: t.contact.successMessage,
        });
        setSenderName("");
        setSenderEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while submitting feedback.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow={data.settings.programSection}
        title={t.contact.title}
        subtitle={t.contact.subtitle}
        dataMode={data.dataMode}
      />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
              {t.contact.channelsHeading}
            </h2>
            <p className="mt-2 text-xs text-[var(--ink-secondary)]">
              {t.contact.socialNotice}
            </p>

            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                  Campus & Section
                </dt>
                <dd className="mt-1 text-[var(--ink-primary)]">
                  {data.settings.contactOffice}
                </dd>
              </div>
              <div>
                <dt className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                  Contact Email
                </dt>
                <dd className="mt-1 font-mono-code text-xs text-[var(--ink-primary)]">
                  {data.settings.contactEmail}
                </dd>
              </div>
              <div>
                <dt className="font-mono-code text-xs uppercase text-[var(--accent-gold-strong)]">
                  Social Links
                </dt>
                <dd className="mt-2 space-y-2">
                  {data.settings.socialLinks.map((link, idx) => (
                    <a
                      key={`${link.label}-${idx}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded border border-[var(--border-hairline)] px-3 py-2 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent-gold)]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRightIcon className="h-4 w-4 text-[var(--accent-gold-strong)]" />
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        <section className="lg:col-span-7">
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <h2 className="font-editorial text-2xl font-bold text-[var(--ink-primary)]">
              {t.contact.feedbackHeading}
            </h2>
            <p className="mt-2 text-xs text-[var(--ink-secondary)]">
              {t.contact.feedbackPrivacy}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="fb-website">Website</label>
                <input
                  id="fb-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteHoneypot}
                  onChange={(e) => setWebsiteHoneypot(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fb-name"
                    className="block text-xs font-medium text-[var(--ink-primary)]"
                  >
                    {t.contact.nameLabel}
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    maxLength={100}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="fb-email"
                    className="block text-xs font-medium text-[var(--ink-primary)]"
                  >
                    {t.contact.emailLabel}
                  </label>
                  <input
                    id="fb-email"
                    type="email"
                    maxLength={160}
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="fb-category"
                  className="block text-xs font-medium text-[var(--ink-primary)]"
                >
                  {t.contact.categoryLabel}
                </label>
                <select
                  id="fb-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as FeedbackCategory)
                  }
                  className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                >
                  <option value="suggestion">
                    {t.contact.categories.suggestion}
                  </option>
                  <option value="correction_report">
                    {t.contact.categories.correction_report}
                  </option>
                  <option value="general_feedback">
                    {t.contact.categories.general_feedback}
                  </option>
                  <option value="feature_request">
                    {t.contact.categories.feature_request}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="fb-subject"
                  className="block text-xs font-medium text-[var(--ink-primary)]"
                >
                  {t.contact.subjectLabel} *
                </label>
                <input
                  id="fb-subject"
                  type="text"
                  required
                  minLength={3}
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div>
                <label
                  htmlFor="fb-message"
                  className="block text-xs font-medium text-[var(--ink-primary)]"
                >
                  {t.contact.messageLabel} *
                </label>
                <textarea
                  id="fb-message"
                  required
                  rows={5}
                  minLength={10}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </div>

              {statusMessage ? (
                <p
                  role="status"
                  className={`rounded border px-3 py-2 text-sm ${
                    statusMessage.type === "success"
                      ? "border-emerald-700/30 bg-emerald-900/10 text-emerald-800 dark:text-emerald-300"
                      : "border-red-700/30 bg-red-900/10 text-red-700 dark:text-red-300"
                  }`}
                >
                  {statusMessage.text}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-[#101D35] px-5 py-2.5 text-sm font-medium text-[#F5F3EE] transition-colors hover:bg-[#192D52] disabled:opacity-60"
              >
                {submitting ? t.contact.submitting : t.contact.submitButton}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
