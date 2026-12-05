import { prisma } from "@/lib/db";

export async function writeAudit(
  actorId: string | null,
  action: string,
  entity: string,
  entityId: string | null,
  detail: string,
) {
  await prisma.auditLog.create({
    data: {
      actorId,
      action,
      entity,
      entityId,
      detail: detail.slice(0, 2000),
    },
  });
}

export async function writeNotice(userId: string, title: string, body: string, href = "", respectPreference = true) {
  if (respectPreference) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { notifyOnStatus: true, active: true },
    });
    if (!user?.active || !user.notifyOnStatus) return;
  }
  await prisma.notification.create({
    data: { userId, title, body: body.slice(0, 2000), href },
  });
}
