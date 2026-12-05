import { allocateCode } from "@/lib/codes";
import { ORDER_TRANSITIONS, ORDER_TYPE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { lockBook } from "@/lib/settings";

export async function placeOrder(input: {
  userId: string;
  guestName: string;
  notes: string;
  lines: { menuItemId: string; qty: number }[];
  actorId: string;
}) {
  if (input.lines.length < 1 || input.lines.length > 30) return { ok: false as const, error: "order-empty" };
  return prisma.$transaction(async (tx) => {
    await lockBook(tx);
    const ids = [...new Set(input.lines.map((line) => line.menuItemId))];
    if (ids.length !== input.lines.length) return { ok: false as const, error: "order-item" };
    const items = await tx.menuItem.findMany({ where: { id: { in: ids } } });
    const byId = new Map(items.map((item) => [item.id, item]));
    let total = 0;
    const prepared: { menuItemId: string; qty: number; unitCents: number }[] = [];
    for (const line of input.lines) {
      const item = byId.get(line.menuItemId);
      if (!item || !item.available) return { ok: false as const, error: "order-item" };
      if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 20) return { ok: false as const, error: "qty" };
      total += item.priceCents * line.qty;
      prepared.push({ menuItemId: item.id, qty: line.qty, unitCents: item.priceCents });
    }
    if (!Number.isSafeInteger(total) || total < 0 || total > 2_000_000_00) {
      return { ok: false as const, error: "qty" };
    }
    const code = await allocateCode(tx, "PU");
    const order = await tx.order.create({
      data: {
        code,
        guestName: input.guestName,
        type: ORDER_TYPE,
        status: "new",
        notes: input.notes,
        totalCents: total,
        userId: input.userId,
        lines: { create: prepared },
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: "order.create",
        entity: "Order",
        entityId: order.id,
        detail: `Placed pickup ${code} for ${input.guestName}. Total ${total} cents.`,
      },
    });
    const owner = await tx.user.findUnique({
      where: { id: input.userId },
      select: { notifyOnStatus: true, active: true },
    });
    if (owner?.active && owner.notifyOnStatus) {
      await tx.notification.create({
        data: {
          userId: input.userId,
          title: `${code} is in the kitchen`,
          body: `Pickup order for ${input.guestName} is new. The total is stored in cents from the menu prices at order time.`,
          href: `/orders/${order.id}`,
        },
      });
    }
    return { ok: true as const, id: order.id, code, totalCents: total };
  });
}

export async function updateOrder(input: {
  actorId: string;
  orderId: string;
  status: string;
  notes: string;
}) {
  return prisma.$transaction(async (tx) => {
    await lockBook(tx);
    const current = await tx.order.findUnique({ where: { id: input.orderId } });
    if (!current || current.type !== ORDER_TYPE) return { ok: false as const, error: "order-missing" };
    const allowed = ORDER_TRANSITIONS[current.status] ?? [];
    if (!allowed.includes(input.status)) return { ok: false as const, error: "order-status" };
    const readyAt = input.status === "ready" && !current.readyAt ? new Date() : current.readyAt;
    await tx.order.update({
      where: { id: current.id },
      data: { status: input.status, notes: input.notes, readyAt },
    });
    await tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: "order.update",
        entity: "Order",
        entityId: current.id,
        detail: `Updated ${current.code} to ${input.status}.`,
      },
    });
    if (input.status !== current.status) {
      const owner = await tx.user.findUnique({
        where: { id: current.userId },
        select: { notifyOnStatus: true, active: true },
      });
      if (owner?.active && owner.notifyOnStatus) {
        await tx.notification.create({
          data: {
            userId: current.userId,
            title: `${current.code} is ${input.status}`,
            body:
              input.status === "ready"
                ? `${current.code} is ready for pickup under ${current.guestName}.`
                : `The kitchen set ${current.code} to ${input.status}.`,
            href: `/orders/${current.id}`,
          },
        });
      }
    }
    return { ok: true as const };
  });
}

export async function cancelOrder(input: { actorId: string; orderId: string; asDesk: boolean }) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.order.findUnique({ where: { id: input.orderId } });
    if (!current || current.type !== ORDER_TYPE) return { ok: false as const, error: "order-missing" };
    if (!input.asDesk && current.userId !== input.actorId) return { ok: false as const, error: "order-missing" };
    if (current.status !== "new") return { ok: false as const, error: "order-closed" };
    await tx.order.update({ where: { id: current.id }, data: { status: "cancelled" } });
    await tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: "order.cancel",
        entity: "Order",
        entityId: current.id,
        detail: `Cancelled ${current.code}.`,
      },
    });
    return { ok: true as const };
  });
}
