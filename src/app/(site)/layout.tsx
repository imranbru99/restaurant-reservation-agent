import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";
import { SiteFooter, SiteHeader } from "@/components/site-frame";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [brand, user] = await Promise.all([publicBrand(), getSessionUser()]);
  return (
    <>
      <SiteHeader brand={brand} user={user} />
      <main id="main" className="mx-auto max-w-6xl px-4 py-10">
        {children}
      </main>
      <SiteFooter brand={brand} />
    </>
  );
}
