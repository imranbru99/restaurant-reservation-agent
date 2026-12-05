import Link from "next/link";

export default function GuestNotFound() {
  return (
    <article>
      <h1 className="font-display text-4xl">That record is not on your book</h1>
      <p className="mt-3 text-muted">It may belong to another account, or the link is old.</p>
      <Link className="mt-4 inline-block font-semibold text-brand" href="/dashboard">
        Dashboard
      </Link>
    </article>
  );
}
