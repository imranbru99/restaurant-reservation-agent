"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/log";
import { singleLine, textValue, validatePassword, validatePersonName, validatePhone } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const name = singleLine(textValue(formData.get("name")));
  const phone = singleLine(textValue(formData.get("phone")));
  if (validatePersonName(name)) redirect("/profile?error=name");
  if (validatePhone(phone)) redirect("/profile?error=phone");
  await prisma.user.update({ where: { id: user.id }, data: { name, phone } });
  await writeAudit(user.id, "profile.update", "User", user.id, "Updated profile name and phone.");
  redirect("/profile?notice=profile-saved");
}

export async function updateSettingsAction(formData: FormData) {
  const user = await requireUser();
  const notifyOnStatus = formData.get("notifyOnStatus") === "yes";
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnStatus } });
  await writeAudit(user.id, "profile.notify", "User", user.id, `Notifications ${notifyOnStatus ? "on" : "off"}.`);
  redirect("/settings?notice=settings-saved");
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row) redirect("/login");
  const matches = await bcrypt.compare(current, row.passwordHash);
  if (!matches) redirect("/settings?error=password-current");
  if (validatePassword(password)) redirect("/settings?error=password");
  if (password !== confirm) redirect("/settings?error=password-match");
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await writeAudit(user.id, "profile.password", "User", user.id, "Changed password.");
  redirect("/settings?notice=password-changed");
}
