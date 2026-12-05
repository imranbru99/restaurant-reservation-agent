import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary } from "@/components/ui";

export const metadata: Metadata = {
  title: "Not allowed",
  description: "This Harbor & Rye account cannot open that desk.",
};

export default function ForbiddenPage() {
  return (
    <article className="mx-auto max-w-xl">
      <h1 className="font-display text-4xl">That desk is closed to this account</h1>
      <p className="mt-3 text-muted">
        Guests can request tables and place pickup orders. Hosts cannot delete accounts or edit roles. If you need a
        different seat at the desk, ask Nora.
      </p>
      <Link className={`${btnPrimary} mt-6`} href="/dashboard">
        Back to your book
      </Link>
    </article>
  );
}
