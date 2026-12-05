"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLink = { href: string; label: string; exact?: boolean };

export function PrimaryNav({ links, orientation = "row" }: { links: NavLink[]; orientation?: "row" | "column" }) {
  const pathname = usePathname();
  const className = orientation === "column" ? "grid gap-1 px-3" : "flex flex-wrap items-center gap-1";
  return (
    <nav className={className} aria-label="Primary">
      {links.map((link) => {
        const active = link.exact ? pathname === link.href : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-2 text-sm font-semibold ${active ? "bg-brand text-brand-ink" : "text-ink hover:bg-soft"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
