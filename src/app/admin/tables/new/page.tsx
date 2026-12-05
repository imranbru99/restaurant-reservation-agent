import type { Metadata } from "next";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { TableForm } from "@/components/forms";
import { Flash, PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "New table", description: "Add a table to the Harbor & Rye floor." };

export default async function NewTablePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("tables.write");
  const query = await searchParams;
  return (
    <div className="max-w-xl">
      <Flash error={queryValue(query.error)} />
      <PageIntro eyebrow="Floor" title="New table" lede="Name, seats, and zone. Inactive tables are skipped by the host rule." />
      <div className={panelClass}>
        <TableForm />
      </div>
    </div>
  );
}
