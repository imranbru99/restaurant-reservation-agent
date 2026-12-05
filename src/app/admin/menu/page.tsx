import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import { groupMenu } from "@/lib/menu";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, btnPrimary } from "@/components/ui";

export const metadata: Metadata = { title: "Menu", description: "Edit the Harbor & Rye menu." };

export default async function MenuAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("menu.write");
  const query = await searchParams;
  const groups = groupMenu(await prisma.menuItem.findMany());
  return (
    <div>
      <Flash notice={queryValue(query.notice)} error={queryValue(query.error)} />
      <PageIntro eyebrow="Kitchen" title="Menu" lede="Prices are stored in cents. Unavailable dishes stay on past orders and drop off the pickup list." />
      <Link className={`${btnPrimary} mb-4`} href="/admin/menu/new">
        Add a dish
      </Link>
      {groups.map((group) => (
        <section key={group.section} className="mt-6">
          <h2 className="font-display text-2xl">{group.section}</h2>
          <ul className="mt-2 divide-y divide-line">
            {group.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <Link className="font-semibold" href={`/admin/menu/${item.id}`}>
                  {item.name}
                </Link>
                <span>
                  {money(item.priceCents)} · {item.available ? "Available" : "Unavailable"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
