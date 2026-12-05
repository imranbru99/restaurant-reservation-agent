import { allocateCode } from "@/lib/codes";
import {
  BLOCKING_STATUSES,
  HOST_PREFIX,
  RESERVATION_TRANSITIONS,
  WAIT_NOTE,
  seatNote,
  suggestNote,
} from "@/lib/constants";
import type { Db } from "@/lib/db";
import { prisma } from "@/lib/db";
import { lockBook } from "@/lib/settings";

type TablePick = { id: string; name: string; seats: number; zone: string; active: boolean };

function guestNotes(notes: string) {
  return notes
    .split("\n")
    .filter((line) => !line.startsWith(HOST_PREFIX))
    .join("\n")
    .trim();
}

export function composeNotes(notes: string, hostLine: string) {
  const guest = guestNotes(notes);
  return guest ? `${guest}\n${HOST_PREFIX}${hostLine}` : `${HOST_PREFIX}${hostLine}`;
}

async function readFlag(db: Db, key: string, fallback: string) {
  const row = await db.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

async function isFree(db: Db, tableId: string, start: Date, end: Date, ignoreReservationId?: string) {
  const clash = await db.reservation.findFirst({
    where: {
      ...(ignoreReservationId ? { id: { not: ignoreReservationId } } : {}),
      tableId,
      status: { in: [...BLOCKING_STATUSES] },
      start: { lt: end },
      end: { gt: start },
    },
    select: { id: true },
  });
  return !clash;
}

export async function findFreeTable(
  db: Db,
  input: { partySize: number; start: Date; end: Date; ignoreReservationId?: string },
) {
  const tables = await db.table.findMany({
    where: { active: true, seats: { gte: input.partySize } },
    orderBy: [{ seats: "asc" }, { name: "asc" }],
  });
  for (const table of tables) {
    if (await isFree(db, table.id, input.start, input.end, input.ignoreReservationId)) return table;
  }
  return null;
}

export async function occupiedTableIds(start: Date, end: Date, ignoreReservationId?: string) {
  const rows = await prisma.reservation.findMany({
    where: {
      ...(ignoreReservationId ? { id: { not: ignoreReservationId } } : {}),
      status: { in: [...BLOCKING_STATUSES] },
      tableId: { not: null },
      start: { lt: end },
      end: { gt: start },
    },
    select: { tableId: true },
  });
  return new Set(rows.map((row) => row.tableId).filter((id): id is string => Boolean(id)));
}

async function notifyOwner(db: Db, userId: string, title: string, body: string, href: string) {
  const owner = await db.user.findUnique({
    where: { id: userId },
    select: { notifyOnStatus: true, active: true },
  });
  if (!owner?.active || !owner.notifyOnStatus) return;
  await db.notification.create({
    data: { userId, title, body: body.slice(0, 2000), href },
  });
}

async function applyAssignment(db: Db, reservationId: string, actorId: string | null) {
  const reservation = await db.reservation.findUnique({
    where: { id: reservationId },
    include: { table: true },
  });
  if (!reservation) throw new Error("Reservation was not found.");
  if (reservation.status === "cancelled" || reservation.status === "completed" || reservation.status === "no-show") {
    return `Skipped ${reservation.code}. The reservation is ${reservation.status}.`;
  }
  if (reservation.status === "seated" && reservation.tableId) {
    const where = reservation.table ? ` at ${reservation.table.name}` : "";
    return `${reservation.code} is already seated${where}.`;
  }

  const autoSeat = (await readFlag(db, "autoSeatEnabled", "true")) === "true";
  let table: TablePick | null = null;
  if (reservation.table && reservation.table.active && reservation.table.seats >= reservation.partySize) {
    const stillFree = await isFree(db, reservation.table.id, reservation.start, reservation.end, reservation.id);
    if (stillFree) table = reservation.table;
  }
  if (!table) {
    table = await findFreeTable(db, {
      partySize: reservation.partySize,
      start: reservation.start,
      end: reservation.end,
      ignoreReservationId: reservation.id,
    });
  }

  const href = `/reservations/${reservation.id}`;
  if (!table) {
    const notes = composeNotes(reservation.notes, WAIT_NOTE);
    const changed = reservation.tableId !== null || reservation.status !== "requested" || notes !== reservation.notes;
    if (changed) {
      await db.reservation.update({
        where: { id: reservation.id },
        data: { tableId: null, status: "requested", notes },
      });
      await db.auditLog.create({
        data: {
          actorId,
          action: "reservation.assign",
          entity: "Reservation",
          entityId: reservation.id,
          detail: `${reservation.code} stays requested. ${WAIT_NOTE}`,
        },
      });
      await notifyOwner(
        db,
        reservation.userId,
        `${reservation.code} is waiting on a table`,
        `${WAIT_NOTE} Party of ${reservation.partySize}.`,
        href,
      );
    }
    return `${reservation.code} stays requested. ${WAIT_NOTE}`;
  }

  const nextStatus = autoSeat ? "seated" : "requested";
  const hostLine = autoSeat ? seatNote(table) : suggestNote(table);
  const notes = composeNotes(reservation.notes, hostLine);
  const changed = reservation.tableId !== table.id || reservation.status !== nextStatus || notes !== reservation.notes;
  if (!changed) {
    return `${reservation.code} already ${nextStatus === "seated" ? "seated" : "holding"} at ${table.name}.`;
  }

  await db.reservation.update({
    where: { id: reservation.id },
    data: { tableId: table.id, status: nextStatus, notes },
  });
  const summary = autoSeat
    ? `Seated ${reservation.code} at ${table.name}.`
    : `Suggested ${table.name} for ${reservation.code}. Status stays requested.`;
  await db.auditLog.create({
    data: {
      actorId,
      action: "reservation.assign",
      entity: "Reservation",
      entityId: reservation.id,
      detail: summary,
    },
  });
  await notifyOwner(
    db,
    reservation.userId,
    autoSeat ? `${reservation.code} is seated` : `${reservation.code} has a suggested table`,
    autoSeat
      ? `Party of ${reservation.partySize} is seated at ${table.name}.`
      : `We are holding ${table.name} for your party of ${reservation.partySize}. The host still needs to confirm seating.`,
    href,
  );
  return summary;
}

export async function placeReservation(input: {
  userId: string;
  guestName: string;
  partySize: number;
  start: Date;
  end: Date;
  notes: string;
  actorId: string;
}) {
  return prisma.$transaction(async (tx) => {
    await lockBook(tx);
    const code = await allocateCode(tx, "HR");
    const created = await tx.reservation.create({
      data: {
        code,
        guestName: input.guestName,
        partySize: input.partySize,
        start: input.start,
        end: input.end,
        status: "requested",
        notes: guestNotes(input.notes),
        userId: input.userId,
      },
    });
    const summary = await applyAssignment(tx, created.id, input.actorId);
    await tx.job.create({
      data: {
        type: "RESERVATION_ASSIGN",
        payload: JSON.stringify({ reservationId: created.id }),
        status: "pending",
        runAt: new Date(),
        reservationId: created.id,
        createdById: input.actorId,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: "reservation.create",
        entity: "Reservation",
        entityId: created.id,
        detail: `Requested ${code} for ${input.guestName}, party of ${input.partySize}. ${summary}`,
      },
    });
    return { id: created.id, code, summary };
  });
}

export async function assignReservation(reservationId: string, actorId: string | null) {
  return prisma.$transaction(async (tx) => {
    await lockBook(tx);
    return applyAssignment(tx, reservationId, actorId);
  });
}

export async function updateReservation(input: {
  actorId: string;
  reservationId: string;
  guestName: string;
  partySize: number;
  start: Date;
  end: Date;
  notes: string;
  status: string;
  tableId: string | null;
}) {
  return prisma.$transaction(async (tx) => {
    await lockBook(tx);
    const current = await tx.reservation.findUnique({ where: { id: input.reservationId } });
    if (!current) return { ok: false as const, error: "reservation-missing" };
    const allowed = RESERVATION_TRANSITIONS[current.status] ?? [];
    if (!allowed.includes(input.status)) return { ok: false as const, error: "status" };

    if (input.status === "seated" && !input.tableId) return { ok: false as const, error: "table" };

    if (input.tableId && (input.status === "requested" || input.status === "seated")) {
      const table = await tx.table.findUnique({ where: { id: input.tableId } });
      if (!table || !table.active) return { ok: false as const, error: "table" };
      if (table.seats < input.partySize) return { ok: false as const, error: "table-fit" };
      const free = await isFree(tx, table.id, input.start, input.end, current.id);
      if (!free) return { ok: false as const, error: "table-busy" };
    } else if (input.tableId) {
      const table = await tx.table.findUnique({ where: { id: input.tableId }, select: { id: true } });
      if (!table) return { ok: false as const, error: "table" };
    }

    await tx.reservation.update({
      where: { id: current.id },
      data: {
        guestName: input.guestName,
        partySize: input.partySize,
        start: input.start,
        end: input.end,
        notes: input.notes,
        status: input.status,
        tableId: input.tableId,
      },
    });
    const detail = `Updated ${current.code} to ${input.status}.`;
    await tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: "reservation.update",
        entity: "Reservation",
        entityId: current.id,
        detail,
      },
    });
    if (input.status !== current.status || input.tableId !== current.tableId) {
      await notifyOwner(
        tx,
        current.userId,
        `${current.code} was updated`,
        `The host set ${current.code} to ${input.status}.`,
        `/reservations/${current.id}`,
      );
    }
    return { ok: true as const };
  });
}

export async function cancelReservation(input: { actorId: string; reservationId: string; asDesk: boolean }) {
  return prisma.$transaction(async (tx) => {
    await lockBook(tx);
    const current = await tx.reservation.findUnique({ where: { id: input.reservationId } });
    if (!current) return { ok: false as const, error: "reservation-missing" };
    if (!input.asDesk && current.userId !== input.actorId) return { ok: false as const, error: "reservation-missing" };
    if (current.status !== "requested" && current.status !== "seated") {
      return { ok: false as const, error: "reservation-closed" };
    }
    if (!input.asDesk && current.start.getTime() <= Date.now()) return { ok: false as const, error: "started" };
    const notes = composeNotes(current.notes, "Cancelled.");
    await tx.reservation.update({
      where: { id: current.id },
      data: { status: "cancelled", notes },
    });
    await tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: "reservation.cancel",
        entity: "Reservation",
        entityId: current.id,
        detail: `Cancelled ${current.code}.`,
      },
    });
    await notifyOwner(
      tx,
      current.userId,
      `${current.code} was cancelled`,
      `The reservation for ${current.guestName} was cancelled and the table was released.`,
      `/reservations/${current.id}`,
    );
    return { ok: true as const };
  });
}
