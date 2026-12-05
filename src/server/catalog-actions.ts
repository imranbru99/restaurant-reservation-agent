"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/log";
import { lockBook } from "@/lib/settings";
import {
  parseCents,
  singleLine,
  textValue,
  validateNotes,
  validateSeats,
  validateZone,
} from "@/lib/validators";
import { requirePermission } from "@/server/session";

export async function saveMenuItemAction(formData: FormData) {
  const user = await requirePermission("menu.write");
  const id = textValue(formData.get("id"));
  const back = id ? `/admin/menu/${id}` : "/admin/menu/new";
  const name = singleLine(textValue(formData.get("name")));
  const section = singleLine(textValue(formData.get("section")));
  const description = singleLine(textValue(formData.get("description")));
  const priceCents = parseCents(textValue(formData.get("price")));
  const available = formData.get("available") === "yes";
  if (name.length < 2 || name.length > 80) redirect(`${back}?error=menu-name`);
  if (section.length < 2 || section.length > 40) redirect(`${back}?error=section`);
  if (description.length > 300) redirect(`${back}?error=description`);
  if (priceCents === null) redirect(`${back}?error=price`);

  if (id) {
    const existing = await prisma.menuItem.findUnique({ where: { id } });
    if (!existing) redirect("/admin/menu?error=fields");
    await prisma.$transaction(async (tx) => {
      await lockBook(tx);
      await tx.menuItem.update({
        where: { id },
        data: { name, section, description, priceCents, available },
      });
    });
    await writeAudit(user.id, "menu.update", "MenuItem", id, `Updated ${name}.`);
    redirect(`/admin/menu/${id}?notice=saved`);
  }

  const created = await prisma.menuItem.create({
    data: { name, section, description, priceCents, available },
  });
  await writeAudit(user.id, "menu.create", "MenuItem", created.id, `Added ${name} at ${priceCents} cents.`);
  redirect(`/admin/menu/${created.id}?notice=created`);
}

export async function deleteMenuItemAction(formData: FormData) {
  const user = await requirePermission("menu.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect(`/admin/menu/${id}?error=confirm`);
  const existing = await prisma.menuItem.findUnique({ where: { id }, include: { _count: { select: { lines: true } } } });
  if (!existing) redirect("/admin/menu?error=fields");
  if (existing._count.lines > 0) redirect(`/admin/menu/${id}?error=menu-used`);
  await prisma.menuItem.delete({ where: { id } });
  await writeAudit(user.id, "menu.delete", "MenuItem", id, `Deleted ${existing.name}.`);
  redirect("/admin/menu?notice=deleted");
}

export async function saveTableAction(formData: FormData) {
  const user = await requirePermission("tables.write");
  const id = textValue(formData.get("id"));
  const back = id ? `/admin/tables/${id}` : "/admin/tables/new";
  const name = singleLine(textValue(formData.get("name")));
  const seats = validateSeats(textValue(formData.get("seats")));
  const zone = textValue(formData.get("zone"));
  const active = formData.get("active") === "yes";
  if (name.length < 2 || name.length > 40) redirect(`${back}?error=table-name`);
  if (seats === null) redirect(`${back}?error=seats`);
  if (!validateZone(zone)) redirect(`${back}?error=zone`);

  const clash = await prisma.table.findFirst({ where: { name, NOT: id ? { id } : undefined } });
  if (clash) redirect(`${back}?error=table-taken`);

  if (id) {
    const existing = await prisma.table.findUnique({ where: { id } });
    if (!existing) redirect("/admin/tables?error=fields");
    await prisma.table.update({ where: { id }, data: { name, seats, zone, active } });
    await writeAudit(user.id, "table.update", "Table", id, `Updated ${name}, ${seats} seats, ${zone}.`);
    redirect(`/admin/tables/${id}?notice=saved`);
  }

  const created = await prisma.table.create({ data: { name, seats, zone, active } });
  await writeAudit(user.id, "table.create", "Table", created.id, `Added ${name}.`);
  redirect(`/admin/tables/${created.id}?notice=created`);
}

export async function deleteTableAction(formData: FormData) {
  const user = await requirePermission("tables.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect(`/admin/tables/${id}?error=confirm`);
  const existing = await prisma.table.findUnique({
    where: { id },
    include: { _count: { select: { reservations: true } } },
  });
  if (!existing) redirect("/admin/tables?error=fields");
  if (existing._count.reservations > 0) redirect(`/admin/tables/${id}?error=table-used`);
  await prisma.table.delete({ where: { id } });
  await writeAudit(user.id, "table.delete", "Table", id, `Deleted ${existing.name}.`);
  redirect("/admin/tables?notice=deleted");
}

export async function saveMediaAction(formData: FormData) {
  const user = await requirePermission("media.write");
  const name = singleLine(textValue(formData.get("name")));
  const path = textValue(formData.get("path"));
  const note = singleLine(textValue(formData.get("note")));
  if (name.length < 2 || name.length > 80) redirect("/admin/media?error=media-name");
  if (!/^\/media\/[a-z0-9-]+\.svg$/.test(path)) redirect("/admin/media?error=media-path");
  if (validateNotes(note, 300)) redirect("/admin/media?error=notes");
  const existing = await prisma.mediaAsset.findUnique({ where: { path } });
  if (existing) redirect("/admin/media?error=media-taken");
  const created = await prisma.mediaAsset.create({
    data: { name, path, mime: "image/svg+xml", note },
  });
  await writeAudit(user.id, "media.create", "MediaAsset", created.id, `Cataloged ${path}.`);
  redirect("/admin/media?notice=created");
}
