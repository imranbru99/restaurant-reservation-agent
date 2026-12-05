import type { Metadata } from "next";
import Link from "next/link";
import { ORDER_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen, money } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { requirePermission } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { Flash, PageIntro, StatusBadge, btnPrimary, inputClass } from "@/components/ui";

export const metadata: Metadata = { title: "Orders", description: "Pickup orders in the Harbor & Rye kitchen." };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("orders.read.all");
  const query = await searchParams;
  const rules = await serviceRules();
  const status = queryValue(query.status);
  const where = ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number]) ? { status } : {};
  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { email: true } } },
    take: 100,
  });
  return (
    <div>
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Kitchen" title="Pickup orders" lede="Move a ticket from new to preparing, ready, and collected. Ready stamps the time." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Link className={btnPrimary} href="/admin/orders/new">
          New counter order
        </Link>
        <form method="get">
          <label className="flex items-center gap-2 text-sm">
            <span className="font-semibold">Status</span>
            <select className={inputClass} name="status" defaultValue={status}>
              <option value="">All</option>
              {ORDER_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button className={btnPrimary} type="submit">
              Filter
            </button>
          </label>
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <caption className="sr-only">Pickup orders</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-2 pr-3">Order</th>
              <th className="py-2 pr-3">Placed</th>
              <th className="py-2 pr-3">Total</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-line">
                <td className="py-3 pr-3">
                  <Link className="font-semibold" href={`/admin/orders/${order.id}`}>
                    {order.code} · {order.guestName}
                  </Link>
                  <div className="text-muted">{order.user.email}</div>
                </td>
                <td className="py-3 pr-3">{formatWhen(order.createdAt, rules.timezone)}</td>
                <td className="py-3 pr-3">{money(order.totalCents)}</td>
                <td className="py-3">
                  <StatusBadge value={order.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
