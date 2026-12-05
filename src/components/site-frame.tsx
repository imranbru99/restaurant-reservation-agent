import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import type { SessionUser } from "@/lib/types";
import { Mark } from "@/components/ui";
import { PrimaryNav } from "@/components/primary-nav";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { formatClock } from "@/lib/time";

const links = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

type Brand = {
  restaurantName: string;
  supportEmail: string;
  phone: string;
  address: string;
  cityLine: string;
  openTime: string;
  closeTime: string;
  lastSeating: string;
};

export function SiteHeader({ brand, user }: { brand: Brand; user: SessionUser | null }) {
  return (
    <header className="border-b border-line bg-elev/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl text-ink">
          <Mark />
          {brand.restaurantName}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <PrimaryNav links={links} />
          <ThemeToggle />
          {user ? (
            <>
              <Link className="rounded-full px-3 py-2 text-sm font-semibold text-ink hover:bg-soft" href={user.role === "USER" ? "/dashboard" : "/admin"}>
                {user.role === "USER" ? "My book" : "Host desk"}
              </Link>
              <form action={logoutAction}>
                <SubmitButton label="Sign out" pendingLabel="Signing out…" variant="ghost" />
              </form>
            </>
          ) : (
            <Link className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-ink" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ brand }: { brand: Brand }) {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-muted md:grid-cols-3">
        <div>
          <p className="font-display text-xl text-ink">{brand.restaurantName}</p>
          <p className="mt-2">
            {brand.address}
            <br />
            {brand.cityLine}
          </p>
        </div>
        <div>
          <p className="font-semibold text-ink">Dinner</p>
          <p className="mt-2">
            Every evening, {formatClock(brand.openTime)} to {formatClock(brand.closeTime)}. Last seating{" "}
            {formatClock(brand.lastSeating)}.
          </p>
          <p className="mt-2">{brand.phone}</p>
          <p>{brand.supportEmail}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/privacy" className="text-ink hover:underline">
            Privacy
          </Link>
          <Link href="/terms" className="text-ink hover:underline">
            Terms
          </Link>
          <Link href="/reservations/new" className="text-ink hover:underline">
            Request a table
          </Link>
          <Link href="/orders/new" className="text-ink hover:underline">
            Order pickup
          </Link>
        </div>
      </div>
    </footer>
  );
}
