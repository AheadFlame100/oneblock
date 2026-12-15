"use client";

import { useState } from "react";
import { CloseIcon } from "@/components/ui/Icons";

export function UploadAssetInput({
  label,
  kind,
  csrfToken,
  value,
  onChange,
}: {
  label: string;
  kind: "image" | "preview_pdf";
  csrfToken: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);
      formData.append("visibility", "public");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-csrf-token": csrfToken },
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Upload failed.");
      } else if (json.url) {
        onChange(json.url);
      }
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-[var(--ink-primary)]">
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Uploaded URL or https://..."
          className="flex-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
        />
        <label className="inline-flex cursor-pointer items-center justify-center rounded border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-gold)]">
          <span>{uploading ? "Uploading..." : "Upload File"}</span>
          <input
            type="file"
            accept={
              kind === "image"
                ? "image/jpeg,image/png,image/webp"
                : "application/pdf"
            }
            disabled={uploading}
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="sr-only"
          />
        </label>
      </div>
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-300">{error}</p>
      ) : null}
    </div>
  );
}

export function PreviewModal({
  title,
  subtitle,
  body,
  meta,
  onClose,
}: {
  title: string;
  subtitle?: string;
  body: string;
  meta?: string;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview: ${title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091221]/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <p className="font-mono-code text-[11px] uppercase text-[var(--accent-gold-strong)]">
              Pre-Publish Preview
            </p>
            <h3 className="font-editorial mt-1 text-xl font-bold text-[var(--ink-primary)]">
              {title}
            </h3>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                {subtitle}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded p-1 text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--ink-primary)]">
          {body}
        </div>
        {meta ? (
          <p className="mt-4 border-t border-[var(--border-hairline)] pt-3 font-mono-code text-xs text-[var(--ink-secondary)]">
            {meta}
          </p>
        ) : null}
      </div>
    </div>
  );
}
