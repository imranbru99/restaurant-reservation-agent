import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { queryValue } from "@/lib/validators";
import { deleteMenuItemAction } from "@/server/catalog-actions";
import { requirePermission } from "@/server/session";
import { MenuForm } from "@/components/forms";
import { ConfirmDelete, Flash, PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "Edit dish", description: "Update a Harbor & Rye menu item." };

export default async function EditMenuPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("menu.write");
  const { id } = await params;
  const query = await searchParams;
  const item = await prisma.menuItem.findUnique({ where: { id } });
  if (!item) notFound();
  return (
    <div className="grid max-w-xl gap-4">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Kitchen" title={item.name} lede="Saving a price does not rewrite orders already on the book. Those lines keep the cents they were given." />
      <div className={panelClass}>
        <MenuForm item={item} />
      </div>
      <div className={panelClass}>
        <h2 className="mb-3 font-display text-2xl">Remove this dish</h2>
        <ConfirmDelete
          action={deleteMenuItemAction}
          id={item.id}
          label="Delete dish"
          hint="Delete only if no order has used it. Otherwise mark it unavailable."
        />
      </div>
    </div>
  );
}
