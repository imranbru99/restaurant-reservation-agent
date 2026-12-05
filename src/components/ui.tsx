import Link from "next/link";
import type { ReactNode } from "react";
import { flashError, flashNotice, jobSummary } from "@/lib/flash";
import { labelOf } from "@/lib/constants";
import { SubmitButton } from "@/components/submit-button";
import { btnDanger, btnGhost, btnPrimary, inputClass, panelClass } from "@/components/styles";

export { btnDanger, btnGhost, btnPrimary, inputClass, panelClass };

const badgeTone: Record<string, string> = {
  requested: "text-info",
  seated: "text-ok",
  completed: "text-ok",
  cancelled: "text-muted",
  "no-show": "text-warn",
  new: "text-info",
  preparing: "text-warn",
  ready: "text-ok",
  collected: "text-ok",
  pending: "text-warn",
  processing: "text-info",
  failed: "text-bad",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full border border-line bg-soft px-2.5 py-1 text-xs font-semibold ${badgeTone[value] ?? "text-ink"}`}>
      {labelOf(value)}
    </span>
  );
}

export function Flash({
  error,
  notice,
  processed,
  completed,
  failed,
}: {
  error?: string;
  notice?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  const errorText = flashError(error);
  const noticeText = flashNotice(notice);
  const jobs = jobSummary(processed, completed, failed);
  if (!errorText && !noticeText && !jobs) return null;
  return (
    <div className="mb-4 grid gap-2">
      {errorText ? (
        <p role="alert" className="rounded-xl border border-bad/40 bg-soft px-4 py-3 text-sm text-bad">
          {errorText}
        </p>
      ) : null}
      {noticeText ? (
        <p role="status" className="rounded-xl border border-ok/40 bg-soft px-4 py-3 text-sm text-ok">
          {noticeText}
        </p>
      ) : null}
      {jobs ? (
        <p role="status" className="rounded-xl border border-line bg-soft px-4 py-3 text-sm">
          {jobs}
        </p>
      ) : null}
    </div>
  );
}

export function PageIntro({ eyebrow, title, lede }: { eyebrow?: string; title: string; lede?: string }) {
  return (
    <div className="mb-6">
      {eyebrow ? <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">{eyebrow}</p> : null}
      <h1 className="mt-1 font-display text-4xl leading-tight text-ink">{title}</h1>
      {lede ? <p className="mt-2 max-w-3xl text-base text-muted">{lede}</p> : null}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-semibold text-ink">{label}</span>
      {children}
      {hint ? <span className="text-muted">{hint}</span> : null}
    </label>
  );
}

export function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" className="text-brand">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path d="M6 20c4 0 4-6 8-6s4 6 8 6 4-6 8-6" fill="none" stroke="var(--brand-ink)" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 8v4" stroke="var(--brand-ink)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyState({ title, body, href, action }: { title: string; body: string; href?: string; action?: string }) {
  return (
    <div className={`${panelClass} text-sm`}>
      <h2 className="font-display text-2xl">{title}</h2>
      <p className="mt-2 text-muted">{body}</p>
      {href && action ? (
        <Link className={`${btnPrimary} mt-4`} href={href}>
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function DataList({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label}>
          <dt className="text-sm text-muted">{row.label}</dt>
          <dd className="mt-1 font-semibold">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ConfirmDelete({
  action,
  id,
  label,
  hint,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label: string;
  hint: string;
}) {
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="id" value={id} />
      <label className="flex items-start gap-2 text-sm">
        <input className="mt-1" type="checkbox" name="confirm" value="yes" required />
        <span>{hint}</span>
      </label>
      <SubmitButton label={label} pendingLabel="Removing…" variant="danger" />
    </form>
  );
}
