"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { PERMISSIONS, USER_PERMISSIONS, can } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { writeAudit, writeNotice } from "@/lib/log";
import {
  singleLine,
  slugify,
  textValue,
  validateClock,
  validateEmail,
  validatePassword,
  validatePersonName,
  validatePhone,
  validateSlug,
  validateTimeZone,
} from "@/lib/validators";
import { getSessionUser, requirePermission, requireUser } from "@/server/session";

const ROLES = ["ADMIN", "STAFF", "USER"] as const;
const PERMISSION_KEYS = new Set<string>(PERMISSIONS.map((item) => item.key));
const GUEST_KEYS = new Set<string>(USER_PERMISSIONS);

async function otherActiveAdmins(exceptId: string) {
  return prisma.user.count({
    where: { active: true, id: { not: exceptId }, role: { name: "ADMIN" } },
  });
}

export async function createUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const name = singleLine(textValue(formData.get("name")));
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = singleLine(textValue(formData.get("phone")));
  const password = String(formData.get("password") || "");
  const requestedRole = textValue(formData.get("role"));
  if (validatePersonName(name)) redirect("/admin/users/new?error=name");
  if (validateEmail(email)) redirect("/admin/users/new?error=email");
  if (validatePhone(phone)) redirect("/admin/users/new?error=phone");
  if (validatePassword(password)) redirect("/admin/users/new?error=password");
  const roleName = can(actor, "roles.write") && ROLES.includes(requestedRole as (typeof ROLES)[number]) ? requestedRole : "USER";
  if (actor.role === "STAFF" && roleName !== "USER") redirect("/admin/users/new?error=user-role");
  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) redirect("/admin/users/new?error=role");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/admin/users/new?error=taken");
  const created = await prisma.user.create({
    data: { name, email, phone, passwordHash: await bcrypt.hash(password, 10), roleId: role.id },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email} as ${roleName}.`);
  redirect(`/admin/users/${created.id}?notice=created`);
}

export async function updateUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = textValue(formData.get("id"));
  const back = `/admin/users/${id}`;
  const name = singleLine(textValue(formData.get("name")));
  const phone = singleLine(textValue(formData.get("phone")));
  const password = String(formData.get("password") || "");
  const active = formData.get("active") === "yes";
  const requestedRole = textValue(formData.get("role"));
  if (!id) redirect("/admin/users?error=user-missing");
  if (validatePersonName(name)) redirect(`${back}?error=name`);
  if (validatePhone(phone)) redirect(`${back}?error=phone`);
  if (password && validatePassword(password)) redirect(`${back}?error=password`);
  const current = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!current) redirect("/admin/users?error=user-missing");
  if (current.id === actor.id && !active) redirect(`${back}?error=user-self`);

  let roleId = current.roleId;
  if (can(actor, "roles.write") && requestedRole && requestedRole !== current.role.name) {
    if (!ROLES.includes(requestedRole as (typeof ROLES)[number])) redirect(`${back}?error=role`);
    const role = await prisma.role.findUnique({ where: { name: requestedRole } });
    if (!role) redirect(`${back}?error=role`);
    if (current.role.name === "ADMIN" && requestedRole !== "ADMIN") {
      const others = await otherActiveAdmins(current.id);
      if (others === 0) redirect(`${back}?error=user-last-admin`);
    }
    roleId = role.id;
  }

  if (current.role.name === "ADMIN" && current.active && !active) {
    const others = await otherActiveAdmins(current.id);
    if (others === 0) redirect(`${back}?error=user-last-admin`);
  }

  await prisma.user.update({
    where: { id },
    data: {
      name,
      phone,
      active,
      roleId,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(actor.id, "user.update", "User", id, `Updated ${current.email}.`);
  redirect(`${back}?notice=saved`);
}

export async function deleteUserAction(formData: FormData) {
  const actor = await requirePermission("users.delete");
  if (actor.role === "STAFF") redirect("/forbidden");
  const id = textValue(formData.get("id"));
  const back = `/admin/users/${id}`;
  if (formData.get("confirm") !== "yes") redirect(`${back}?error=confirm`);
  const current = await prisma.user.findUnique({
    where: { id },
    include: { role: true, _count: { select: { reservations: true, orders: true } } },
  });
  if (!current) redirect("/admin/users?error=user-missing");
  if (current.id === actor.id) redirect(`${back}?error=user-self`);
  if (current.role.name === "ADMIN") {
    const others = await otherActiveAdmins(current.id);
    if (others === 0) redirect(`${back}?error=user-last-admin`);
  }
  if (current._count.reservations > 0 || current._count.orders > 0) redirect(`${back}?error=user-has-history`);
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${current.email}.`);
  redirect("/admin/users?notice=deleted");
}

export async function updateRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  if (actor.role === "STAFF") redirect("/forbidden");
  const id = textValue(formData.get("id"));
  const back = `/admin/roles/${id}`;
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles?error=fields");
  const selected = new Set(
    formData
      .getAll("perm")
      .filter((value): value is string => typeof value === "string" && PERMISSION_KEYS.has(value)),
  );
  if (role.name === "ADMIN") {
    selected.add("roles.write");
    selected.add("users.delete");
    selected.add("users.write");
    selected.add("users.read");
  }
  if (role.name === "STAFF") {
    selected.delete("roles.write");
    selected.delete("users.delete");
  }
  if (role.name === "USER") {
    for (const key of [...selected]) {
      if (!GUEST_KEYS.has(key)) selected.delete(key);
    }
  }
  const permissions = await prisma.permission.findMany({ where: { key: { in: [...selected] } } });
  await prisma.$transaction(async (tx) => {
    await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
    if (permissions.length > 0) {
      await tx.rolePermission.createMany({
        data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
      });
    }
  });
  await writeAudit(actor.id, "role.update", "Role", role.id, `Updated permissions for ${role.name}.`);
  redirect(`${back}?notice=role-saved`);
}

export async function saveSettingsAction(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const restaurantName = singleLine(textValue(formData.get("restaurantName")));
  const supportEmail = textValue(formData.get("supportEmail")).toLowerCase();
  const phone = singleLine(textValue(formData.get("phone")));
  const address = singleLine(textValue(formData.get("address")));
  const cityLine = singleLine(textValue(formData.get("cityLine")));
  const openTime = textValue(formData.get("openTime"));
  const closeTime = textValue(formData.get("closeTime"));
  const lastSeating = textValue(formData.get("lastSeating"));
  const holdRaw = textValue(formData.get("holdMinutes"));
  const timezone = textValue(formData.get("timezone"));
  const autoSeatEnabled = formData.get("autoSeatEnabled") === "yes" ? "true" : "false";
  const hold = Number(holdRaw);
  if (restaurantName.length < 2 || restaurantName.length > 80) redirect("/admin/settings?error=setting");
  if (validateEmail(supportEmail)) redirect("/admin/settings?error=email");
  if (validatePhone(phone) || !phone) redirect("/admin/settings?error=phone");
  if (address.length < 4 || cityLine.length < 4) redirect("/admin/settings?error=setting");
  if (!validateClock(openTime) || !validateClock(closeTime) || !validateClock(lastSeating)) {
    redirect("/admin/settings?error=setting");
  }
  if (!(hold === 60 || hold === 90 || hold === 120)) redirect("/admin/settings?error=setting");
  if (!validateTimeZone(timezone)) redirect("/admin/settings?error=setting");
  const open = Number(openTime.slice(0, 2)) * 60 + Number(openTime.slice(3));
  const close = Number(closeTime.slice(0, 2)) * 60 + Number(closeTime.slice(3));
  const last = Number(lastSeating.slice(0, 2)) * 60 + Number(lastSeating.slice(3));
  if (!(open < last && last < close && close - last >= 30)) redirect("/admin/settings?error=setting");

  const entries: [string, string][] = [
    ["restaurantName", restaurantName],
    ["supportEmail", supportEmail],
    ["phone", phone],
    ["address", address],
    ["cityLine", cityLine],
    ["openTime", openTime],
    ["closeTime", closeTime],
    ["lastSeating", lastSeating],
    ["holdMinutes", String(hold)],
    ["timezone", timezone],
    ["autoSeatEnabled", autoSeatEnabled],
  ];
  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } }),
    ),
  );
  await writeAudit(actor.id, "settings.update", "Setting", null, `Saved restaurant settings. Auto-seat ${autoSeatEnabled}.`);
  redirect("/admin/settings?notice=desk-settings-saved");
}

export async function savePostAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  const back = id ? `/admin/blog/${id}` : "/admin/blog/new";
  const title = singleLine(textValue(formData.get("title")));
  const slugInput = textValue(formData.get("slug"));
  const excerpt = singleLine(textValue(formData.get("excerpt")));
  const content = textValue(formData.get("content"));
  const authorName = singleLine(textValue(formData.get("authorName")));
  const published = formData.get("published") === "yes";
  const slug = slugInput ? slugInput : slugify(title);
  if (title.length < 4 || title.length > 140) redirect(`${back}?error=title`);
  if (!validateSlug(slug)) redirect(`${back}?error=slug`);
  if (excerpt.length < 20 || excerpt.length > 280) redirect(`${back}?error=excerpt`);
  if (content.length < 40 || content.length > 20000) redirect(`${back}?error=content`);
  if (validatePersonName(authorName)) redirect(`${back}?error=author`);
  const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) redirect(`${back}?error=slug-taken`);
  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) redirect("/admin/blog?error=fields");
    await prisma.blogPost.update({
      where: { id },
      data: {
        title,
        slug,
        excerpt,
        content,
        authorName,
        published,
        publishedAt: published && !existing.published ? new Date() : existing.publishedAt,
      },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `Updated ${slug}.`);
    redirect(`/admin/blog/${id}?notice=saved`);
  }
  const created = await prisma.blogPost.create({
    data: { title, slug, excerpt, content, authorName, published, publishedAt: new Date() },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, `Created ${slug}.`);
  redirect(`/admin/blog/${created.id}?notice=created`);
}

export async function deletePostAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect(`/admin/blog/${id}?error=confirm`);
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) redirect("/admin/blog?error=fields");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, `Deleted ${existing.slug}.`);
  redirect("/admin/blog?notice=deleted");
}

export async function saveTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = singleLine(textValue(formData.get("name")));
  const role = singleLine(textValue(formData.get("role")));
  const quote = singleLine(textValue(formData.get("quote")));
  const sortOrder = Number(textValue(formData.get("sortOrder")));
  const published = formData.get("published") === "yes";
  if (validatePersonName(name) || role.length < 2 || role.length > 80) redirect("/admin/content?error=name");
  if (quote.length < 12 || quote.length > 400) redirect("/admin/content?error=quote");
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 999) redirect("/admin/content?error=sort-order");
  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, sortOrder, published } });
    await writeAudit(actor.id, "testimonial.update", "Testimonial", id, `Updated quote from ${name}.`);
  } else {
    const created = await prisma.testimonial.create({ data: { name, role, quote, sortOrder, published } });
    await writeAudit(actor.id, "testimonial.create", "Testimonial", created.id, `Added quote from ${name}.`);
  }
  redirect("/admin/content?notice=saved");
}

export async function deleteTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect("/admin/content?error=confirm");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Deleted a guest quote.");
  redirect("/admin/content?notice=deleted");
}

export async function savePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = singleLine(textValue(formData.get("name")));
  const price = singleLine(textValue(formData.get("price")));
  const period = singleLine(textValue(formData.get("period")));
  const description = singleLine(textValue(formData.get("description")));
  const features = textValue(formData.get("features")).trim();
  const sortOrder = Number(textValue(formData.get("sortOrder")));
  const highlighted = formData.get("highlighted") === "yes";
  if (name.length < 2 || name.length > 80) redirect("/admin/content?error=plan-name");
  if (price.length < 1 || price.length > 40) redirect("/admin/content?error=plan-price");
  if (period.length < 2 || period.length > 40) redirect("/admin/content?error=fields");
  if (description.length < 10 || description.length > 300) redirect("/admin/content?error=fields");
  if (features.length < 3 || features.length > 2000) redirect("/admin/content?error=features");
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 999) redirect("/admin/content?error=sort-order");
  const data = { name, price, period, description, features, sortOrder, highlighted };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await writeAudit(actor.id, "plan.update", "PricingPlan", id, `Updated ${name}.`);
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await writeAudit(actor.id, "plan.create", "PricingPlan", created.id, `Added ${name}.`);
  }
  redirect("/admin/content?notice=saved");
}

export async function deletePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect("/admin/content?error=confirm");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Deleted a dining offer.");
  redirect("/admin/content?notice=deleted");
}

export async function markNotificationsReadAction(formData: FormData) {
  const user = await requireUser();
  const scope = textValue(formData.get("scope"));
  if (scope === "all") {
    if (!can(user, "notifications.read")) redirect("/forbidden");
    await prisma.notification.updateMany({ data: { read: true } });
    await writeAudit(user.id, "notifications.read", "Notification", null, "Marked every notification read.");
    redirect("/admin/notifications?notice=notifications-read");
  }
  await prisma.notification.updateMany({ where: { userId: user.id }, data: { read: true } });
  redirect("/notifications?notice=notifications-read");
}

export async function submitContactAction(formData: FormData) {
  if (textValue(formData.get("company"))) redirect("/contact?notice=contact-sent");
  const name = singleLine(textValue(formData.get("name")));
  const email = textValue(formData.get("email")).toLowerCase();
  const subject = singleLine(textValue(formData.get("subject")));
  const message = textValue(formData.get("message"));
  if (validatePersonName(name)) redirect("/contact?error=name");
  if (validateEmail(email)) redirect("/contact?error=email");
  if (subject.length < 3 || subject.length > 120) redirect("/contact?error=subject");
  if (message.length < 10 || message.length > 4000) redirect("/contact?error=message");
  const session = await getSessionUser();
  const saved = await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: session?.id ?? null },
  });
  const admins = await prisma.user.findMany({
    where: { active: true, role: { name: "ADMIN" } },
    select: { id: true },
  });
  for (const admin of admins) {
    await writeNotice(admin.id, "New note from the website", `${name}: ${subject}`, "/admin/messages", false);
  }
  await writeAudit(session?.id ?? null, "contact.create", "ContactMessage", saved.id, `Stored a message from ${email}.`);
  redirect("/contact?notice=contact-sent");
}
