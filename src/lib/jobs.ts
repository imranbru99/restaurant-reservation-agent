import { prisma } from "@/lib/db";
import { assignReservation } from "@/lib/host-rule";

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "RESERVATION_ASSIGN") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  let reservationId = "";
  try {
    const parsed = JSON.parse(payload) as { reservationId?: string };
    reservationId = parsed.reservationId ?? "";
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!reservationId) throw new Error("Job payload is missing reservationId.");
  return assignReservation(reservationId, actorId);
}

export async function enqueueReservationAssign(reservationId: string, createdById: string) {
  const reservation = await prisma.reservation.findUnique({ where: { id: reservationId }, select: { id: true } });
  if (!reservation) return null;
  return prisma.job.create({
    data: {
      type: "RESERVATION_ASSIGN",
      payload: JSON.stringify({ reservationId }),
      status: "pending",
      runAt: new Date(),
      reservationId,
      createdById,
    },
  });
}

export async function enqueueOpenRequests(createdById: string) {
  const open = await prisma.reservation.findMany({
    where: { status: "requested" },
    select: { id: true },
  });
  if (open.length === 0) return 0;
  await prisma.job.createMany({
    data: open.map((row) => ({
      type: "RESERVATION_ASSIGN",
      payload: JSON.stringify({ reservationId: row.id }),
      status: "pending",
      runAt: new Date(),
      reservationId: row.id,
      createdById,
    })),
  });
  return open.length;
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
