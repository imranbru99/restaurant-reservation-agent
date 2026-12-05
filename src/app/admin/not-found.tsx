import Link from "next/link";

export default function AdminNotFound() {
  return (
    <article>
      <h1 className="font-display text-4xl">That desk page is missing</h1>
      <p className="mt-3 text-muted">The record may have been removed, or the address is wrong.</p>
      <Link className="mt-4 inline-block font-semibold text-brand" href="/admin">
        Overview
      </Link>
    </article>
  );
}
