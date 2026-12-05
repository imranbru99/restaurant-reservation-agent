"use server";

import { redirect } from "next/navigation";
import { can, isDeskRole } from "@/lib/permissions";
import { cancelOrder, placeOrder, updateOrder } from "@/lib/orders";
import { singleLine, textValue, validateNotes, validateOrderStatus, validatePersonName } from "@/lib/validators";
import { requirePermission, requireUser } from "@/server/session";

function readLines(formData: FormData) {
  const lines: { menuItemId: string; qty: number }[] = [];
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("qty_") || typeof value !== "string") continue;
    const raw = value.trim();
    if (raw === "" || raw === "0") continue;
    if (!/^\d+$/.test(raw)) return { error: "qty" as const };
    const qty = Number(raw);
    if (qty < 1 || qty > 20) return { error: "qty" as const };
    lines.push({ menuItemId: key.slice(4), qty });
  }
  return { lines };
}

export async function createOrderAction(formData: FormData) {
  const user = await requireUser();
  if (!can(user, "orders.create")) redirect("/forbidden");
  const deskReturn = textValue(formData.get("return")) === "desk";
  if (deskReturn && !isDeskRole(user.role)) redirect("/forbidden");
  const back = deskReturn ? "/admin/orders/new" : "/orders/new";
  const guestName = singleLine(textValue(formData.get("guestName")));
  const notes = textValue(formData.get("notes"));
  if (validatePersonName(guestName)) redirect(`${back}?error=guest`);
  if (validateNotes(notes)) redirect(`${back}?error=notes`);
  const parsed = readLines(formData);
  if ("error" in parsed && parsed.error) redirect(`${back}?error=${parsed.error}`);
  if (!("lines" in parsed) || parsed.lines.length === 0) redirect(`${back}?error=order-empty`);

  const result = await placeOrder({
    userId: user.id,
    guestName,
    notes,
    lines: parsed.lines,
    actorId: user.id,
  });
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  const dest = deskReturn ? `/admin/orders/${result.id}` : `/orders/${result.id}`;
  redirect(`${dest}?notice=order-placed`);
}

export async function updateOrderAction(formData: FormData) {
  const user = await requirePermission("orders.update");
  const id = textValue(formData.get("id"));
  const back = `/admin/orders/${id}`;
  const status = textValue(formData.get("status"));
  const notes = textValue(formData.get("notes"));
  if (!id) redirect("/admin/orders?error=order-missing");
  if (!validateOrderStatus(status)) redirect(`${back}?error=status`);
  if (validateNotes(notes, 500)) redirect(`${back}?error=notes`);
  const result = await updateOrder({ actorId: user.id, orderId: id, status, notes });
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  redirect(`${back}?notice=order-updated`);
}

export async function cancelOrderAction(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("id"));
  const desk = textValue(formData.get("return")) === "desk";
  if (desk && !can(user, "orders.update")) redirect("/forbidden");
  const back = desk ? `/admin/orders/${id}` : `/orders/${id}`;
  if (!id) redirect(desk ? "/admin/orders?error=order-missing" : "/orders?error=order-missing");
  const result = await cancelOrder({ actorId: user.id, orderId: id, asDesk: desk && isDeskRole(user.role) });
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  redirect(`${back}?notice=order-cancelled`);
}
