import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { groupMenu } from "@/lib/menu";
import { queryValue } from "@/lib/validators";
import { requireUser } from "@/server/session";
import { OrderForm } from "@/components/forms";
import { EmptyState, Flash, PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Order pickup",
  description: "Place a Harbor & Rye pickup order. The total is computed on the server in cents.",
};

export default async function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  if (!can(user, "orders.create")) redirect("/forbidden");
  const query = await searchParams;
  const items = await prisma.menuItem.findMany({ where: { available: true }, orderBy: { name: "asc" } });
  const ordered = groupMenu(items).flatMap((group) => group.items);
  return (
    <div className="max-w-2xl">
      <Flash error={queryValue(query.error)} />
      <PageIntro
        eyebrow="Pickup"
        title="Order for the side door"
        lede="Enter quantities. The kitchen prices each line from the current menu and stores the total in cents. Nothing is sent to a courier."
      />
      {ordered.length === 0 ? (
        <EmptyState title="The pickup list is empty" body="Every dish is marked unavailable right now. The room may still be serving." />
      ) : (
        <OrderForm guestName={user.name} items={ordered} />
      )}
    </div>
  );
}
