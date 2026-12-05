import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen, money } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { cancelOrderAction } from "@/server/order-actions";
import { Flash, PageIntro, StatusBadge, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Order", description: "A Harbor & Rye pickup order on your account." };

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const rules = await serviceRules();
  const order = await prisma.order.findUnique({
    where: { id },
    include: { lines: { include: { menuItem: true } } },
  });
  if (!order || order.userId !== user.id) notFound();
  const computed = order.lines.reduce((sum, line) => sum + line.qty * line.unitCents, 0);
  return (
    <div className="max-w-3xl">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow={order.code} title={order.guestName} lede="Pickup only. The total below is the one stored when the order was placed." />
      <section className={panelClass}>
        <StatusBadge value={order.status} />
        <p className="mt-3 text-sm text-muted">Placed {formatWhen(order.createdAt, rules.timezone)}</p>
        {order.readyAt ? <p className="text-sm">Ready at {formatWhen(order.readyAt, rules.timezone)}</p> : null}
        <table className="mt-4 w-full text-sm">
          <caption className="sr-only">Order lines</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-2">Dish</th>
              <th className="py-2">Qty</th>
              <th className="py-2">Unit</th>
              <th className="py-2">Line</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={line.id} className="border-b border-line">
                <td className="py-2">{line.menuItem.name}</td>
                <td className="py-2">{line.qty}</td>
                <td className="py-2">{money(line.unitCents)}</td>
                <td className="py-2">{money(line.qty * line.unitCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-lg font-semibold">Total {money(order.totalCents)}</p>
        {computed !== order.totalCents ? (
          <p className="text-sm text-warn">The stored total is the amount the kitchen will honor.</p>
        ) : (
          <p className="text-sm text-muted">Line totals add up to the stored total.</p>
        )}
        {order.notes ? <p className="mt-3 whitespace-pre-wrap text-sm">{order.notes}</p> : null}
      </section>
      {order.status === "new" ? (
        <form action={cancelOrderAction} className={`${panelClass} mt-4`}>
          <input type="hidden" name="id" value={order.id} />
          <SubmitButton label="Cancel order" pendingLabel="Cancelling…" variant="danger" />
        </form>
      ) : null}
    </div>
  );
}
