import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { queryValue } from "@/lib/validators";
import { deleteTableAction } from "@/server/catalog-actions";
import { requirePermission } from "@/server/session";
import { TableForm } from "@/components/forms";
import { ConfirmDelete, Flash, PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "Edit table", description: "Update a Harbor & Rye table." };

export default async function EditTablePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("tables.write");
  const { id } = await params;
  const query = await searchParams;
  const table = await prisma.table.findUnique({ where: { id } });
  if (!table) notFound();
  return (
    <div className="grid max-w-xl gap-4">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Floor" title={table.name} lede={`${table.seats} seats in the ${table.zone} zone.`} />
      <div className={panelClass}>
        <TableForm table={table} />
      </div>
      <div className={panelClass}>
        <h2 className="mb-3 font-display text-2xl">Remove this table</h2>
        <ConfirmDelete
          action={deleteTableAction}
          id={table.id}
          label="Delete table"
          hint="Delete only if no reservation points at it. Otherwise mark it inactive."
        />
      </div>
    </div>
  );
}
