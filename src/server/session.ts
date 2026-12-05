import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readSession, SESSION_COOKIE } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can, isDeskRole } from "@/lib/permissions";
import type { AppRole, SessionUser } from "@/lib/types";

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await readSession(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
  if (!user || !user.active) return null;
  if (user.role.name !== "ADMIN" && user.role.name !== "STAFF" && user.role.name !== "USER") return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    notifyOnStatus: user.notifyOnStatus,
    role: user.role.name as AppRole,
    permissions: user.role.permissions.map((row) => row.permission.key),
  };
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireDesk() {
  const user = await requireUser();
  if (!isDeskRole(user.role)) redirect("/forbidden");
  return user;
}

export async function requirePermission(permission: string) {
  const user = await requireDesk();
  if (!can(user, permission)) redirect("/forbidden");
  return user;
}

export { can };
