import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { groupMenu } from "@/lib/menu";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { OrderForm } from "@/components/forms";
import { EmptyState, Flash, PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "Counter order", description: "Place a Harbor & Rye pickup order from the host desk." };

export default async function AdminNewOrderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("orders.create");
  const query = await searchParams;
  const items = await prisma.menuItem.findMany({ where: { available: true }, orderBy: { name: "asc" } });
  const ordered = groupMenu(items).flatMap((group) => group.items);
  return (
    <div className="max-w-2xl">
      <Flash error={queryValue(query.error)} />
      <PageIntro eyebrow="Kitchen" title="Counter order" lede={`Stored on ${user.name}'s account, under the name you put on the bag.`} />
      {ordered.length === 0 ? (
        <EmptyState title="Nothing is available" body="Mark a dish available before taking a counter order." href="/admin/menu" action="Edit the menu" />
      ) : (
        <OrderForm guestName="" items={ordered} returnTo="desk" />
      )}
    </div>
  );
}
