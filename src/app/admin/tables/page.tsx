import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, btnPrimary } from "@/components/ui";

export const metadata: Metadata = { title: "Tables", description: "Floor inventory at Harbor & Rye." };

export default async function TablesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("tables.write");
  const query = await searchParams;
  const tables = await prisma.table.findMany({ orderBy: [{ zone: "asc" }, { seats: "asc" }, { name: "asc" }] });
  const seats = tables.filter((table) => table.active).reduce((sum, table) => sum + table.seats, 0);
  return (
    <div>
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Floor" title="Tables" lede={`${seats} active seats. The host rule only offers an active table that seats the party and is free for the whole hold.`} />
      <Link className={`${btnPrimary} mb-4`} href="/admin/tables/new">
        Add a table
      </Link>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <caption className="sr-only">Dining tables</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-2 pr-3">Name</th>
              <th className="py-2 pr-3">Seats</th>
              <th className="py-2 pr-3">Zone</th>
              <th className="py-2">Floor</th>
            </tr>
          </thead>
          <tbody>
            {tables.map((table) => (
              <tr key={table.id} className="border-b border-line">
                <td className="py-3 pr-3">
                  <Link className="font-semibold" href={`/admin/tables/${table.id}`}>
                    {table.name}
                  </Link>
                </td>
                <td className="py-3 pr-3">{table.seats}</td>
                <td className="py-3 pr-3">{table.zone}</td>
                <td className="py-3">{table.active ? "Active" : "Inactive"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
