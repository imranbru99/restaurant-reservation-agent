import Link from "next/link";
import type { ReactNode } from "react";
import { btnPrimary } from "@/components/styles";

export function ErrorState({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Harbor & Rye</p>
      <h1 className="mt-2 font-display text-4xl">{title}</h1>
      <p className="mt-3 text-muted">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {children}
        <Link className={btnPrimary} href="/">
          Back to the wharf
        </Link>
      </div>
    </main>
  );
}
