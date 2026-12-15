import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono-code text-xs font-semibold tracking-widest uppercase text-[var(--accent-gold-strong)]">
        404 · Not Found
      </p>
      <h1 className="font-editorial mt-3 text-3xl font-bold text-[var(--ink-primary)] sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-[var(--ink-secondary)]">
        The requested ONEBLOCK page could not be located or is not publicly published.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-[#101D35] px-5 py-2.5 text-sm font-medium text-[#F5F3EE] transition-colors hover:bg-[#192D52]"
        >
          Return Home
        </Link>
        <Link
          href="/notice-wall"
          className="rounded-md border border-[var(--border-strong)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)]"
        >
          Open Notice Wall
        </Link>
      </div>
    </section>
  );
}
