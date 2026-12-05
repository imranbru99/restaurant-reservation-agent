import Link from "next/link";
import { labelOf } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";
import { logoutAction } from "@/server/auth-actions";
import { PrimaryNav, type NavLink } from "@/components/primary-nav";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";

const links: NavLink[] = [
  { href: "/dashboard", label: "Dashboard", exact: true },
  { href: "/reservations", label: "Reservations" },
  { href: "/orders", label: "Orders" },
  { href: "/menu", label: "Menu" },
  { href: "/notifications", label: "Notifications" },
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Settings" },
];

export function GuestFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-elev">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/dashboard" className="font-display text-2xl">
            Harbor & Rye
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user.role !== "USER" ? (
              <Link className="text-sm font-semibold text-brand" href="/admin">
                Host desk
              </Link>
            ) : null}
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-4">
          <PrimaryNav links={links} />
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
      <footer className="mx-auto flex max-w-6xl items-center justify-between px-4 py-8 text-sm">
        <p>
          <span className="font-semibold">{user.name}</span>
          <span className="text-muted"> · {labelOf(user.role)}</span>
        </p>
        <form action={logoutAction}>
          <SubmitButton label="Sign out" pendingLabel="Signing out…" variant="ghost" />
        </form>
      </footer>
    </div>
  );
}
