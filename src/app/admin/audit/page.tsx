import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { requirePermission } from "@/server/session";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "Audit", description: "Audit log for the Harbor & Rye desk." };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rules = await serviceRules();
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { actor: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <PageIntro eyebrow="Desk" title="Audit log" lede="Sign-ins, bookings, menu edits, and job runs land here." />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <caption className="sr-only">Audit log</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-2 pr-3">When</th>
              <th className="py-2 pr-3">Who</th>
              <th className="py-2 pr-3">Action</th>
              <th className="py-2">Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line align-top">
                <td className="py-3 pr-3">{formatWhen(row.createdAt, rules.timezone)}</td>
                <td className="py-3 pr-3">{row.actor?.name ?? "System"}</td>
                <td className="py-3 pr-3">
                  {row.action}
                  <div className="text-muted">{row.entity}</div>
                </td>
                <td className="py-3">{row.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
