import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen, money } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { queryValue } from "@/lib/validators";
import { updateOrderAction } from "@/server/order-actions";
import { requirePermission } from "@/server/session";
import { StatusOptions } from "@/components/forms";
import { Field, Flash, PageIntro, StatusBadge, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Order ticket", description: "Update a Harbor & Rye pickup order." };

export default async function AdminOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("orders.update");
  const { id } = await params;
  const query = await searchParams;
  const rules = await serviceRules();
  const order = await prisma.order.findUnique({
    where: { id },
    include: { lines: { include: { menuItem: true } }, user: { select: { email: true } } },
  });
  if (!order) notFound();
  return (
    <div className="grid max-w-3xl gap-4">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow={order.code} title={order.guestName} lede={`Pickup for ${order.user.email}. Total ${money(order.totalCents)}.`} />
      <section className={panelClass}>
        <StatusBadge value={order.status} />
        <p className="mt-2 text-sm text-muted">Placed {formatWhen(order.createdAt, rules.timezone)}</p>
        {order.readyAt ? <p className="text-sm">Ready at {formatWhen(order.readyAt, rules.timezone)}</p> : null}
        <ul className="mt-3 grid gap-1 text-sm">
          {order.lines.map((line) => (
            <li key={line.id}>
              {line.qty} × {line.menuItem.name} @ {money(line.unitCents)} = {money(line.qty * line.unitCents)}
            </li>
          ))}
        </ul>
      </section>
      <form action={updateOrderAction} className={`${panelClass} grid gap-4`}>
        <input type="hidden" name="id" value={order.id} />
        <Field label="Status" hint="Ready records the time the first time you choose it. Collected means the guest took the bag.">
          <select className={inputClass} name="status" defaultValue={order.status}>
            <StatusOptions kind="order" current={order.status} />
          </select>
        </Field>
        <Field label="Kitchen notes">
          <textarea className={inputClass} name="notes" maxLength={500} rows={3} defaultValue={order.notes} />
        </Field>
        <SubmitButton label="Update ticket" pendingLabel="Updating…" />
      </form>
    </div>
  );
}
