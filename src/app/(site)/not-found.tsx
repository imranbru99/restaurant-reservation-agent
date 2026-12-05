import Link from "next/link";

export default function SiteNotFound() {
  return (
    <article>
      <h1 className="font-display text-4xl">That page is not on the menu</h1>
      <p className="mt-3 text-muted">Check the address, or start from the dining room.</p>
      <Link className="mt-4 inline-block font-semibold text-brand" href="/">
        Home
      </Link>
    </article>
  );
}
