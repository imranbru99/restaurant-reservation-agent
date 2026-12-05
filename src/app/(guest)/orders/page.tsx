import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen, money } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { EmptyState, Flash, PageIntro, StatusBadge } from "@/components/ui";

export const metadata: Metadata = { title: "My orders", description: "Pickup orders on your Harbor & Rye account." };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const rules = await serviceRules();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { lines: true },
  });
  return (
    <div>
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Pickup" title="My orders" lede="Each total was added on the server from the menu prices at the moment you ordered." />
      {orders.length === 0 ? (
        <EmptyState title="No pickup orders" body="Choose from dishes that are still available." href="/orders/new" action="Place an order" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-sm">
            <caption className="sr-only">Your pickup orders</caption>
            <thead>
              <tr className="border-b border-line text-left">
                <th className="py-2 pr-3">Code</th>
                <th className="py-2 pr-3">Placed</th>
                <th className="py-2 pr-3">For</th>
                <th className="py-2 pr-3">Total</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line">
                  <td className="py-3 pr-3">
                    <Link className="font-semibold" href={`/orders/${order.id}`}>
                      {order.code}
                    </Link>
                  </td>
                  <td className="py-3 pr-3">{formatWhen(order.createdAt, rules.timezone)}</td>
                  <td className="py-3 pr-3">{order.guestName}</td>
                  <td className="py-3 pr-3">{money(order.totalCents)}</td>
                  <td className="py-3">
                    <StatusBadge value={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
