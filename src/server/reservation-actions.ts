"use server";

import { redirect } from "next/navigation";
import { can, isDeskRole } from "@/lib/permissions";
import { cancelReservation, placeReservation, updateReservation } from "@/lib/host-rule";
import { enqueueOpenRequests, enqueueReservationAssign, processDueJobs } from "@/lib/jobs";
import { serviceRules } from "@/lib/settings";
import { zonedDateTime } from "@/lib/time";
import {
  singleLine,
  textValue,
  validateBookingLead,
  validateDurationChoice,
  validateNotes,
  validatePartySize,
  validatePersonName,
  validateReservationStatus,
  validateServiceWindow,
} from "@/lib/validators";
import { requirePermission, requireUser } from "@/server/session";

function slotFromForm(formData: FormData, timezone: string) {
  const date = textValue(formData.get("date"));
  const time = textValue(formData.get("time"));
  const duration = validateDurationChoice(textValue(formData.get("duration")));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || duration === null) return null;
  const start = zonedDateTime(date, time, timezone);
  if (!start) return null;
  return { start, end: new Date(start.getTime() + duration * 60 * 1000) };
}

export async function createReservationAction(formData: FormData) {
  const user = await requireUser();
  if (!can(user, "reservations.create")) redirect("/forbidden");
  const deskReturn = textValue(formData.get("return")) === "desk";
  if (deskReturn && !isDeskRole(user.role)) redirect("/forbidden");
  const back = deskReturn ? "/admin/host/new" : "/reservations/new";
  const rules = await serviceRules();
  const guestName = singleLine(textValue(formData.get("guestName")));
  const partySize = validatePartySize(textValue(formData.get("partySize")));
  const notes = textValue(formData.get("notes"));
  const slot = slotFromForm(formData, rules.timezone);
  if (validatePersonName(guestName)) redirect(`${back}?error=guest`);
  if (partySize === null) redirect(`${back}?error=party`);
  if (validateNotes(notes)) redirect(`${back}?error=notes`);
  if (!slot) redirect(`${back}?error=slot`);
  const windowError = validateServiceWindow(slot.start, slot.end, rules);
  if (windowError) redirect(`${back}?error=${windowError}`);
  const leadError = validateBookingLead(slot.start);
  if (leadError) redirect(`${back}?error=${leadError}`);

  const created = await placeReservation({
    userId: user.id,
    guestName,
    partySize,
    start: slot.start,
    end: slot.end,
    notes,
    actorId: user.id,
  });
  const dest = deskReturn ? `/admin/reservations/${created.id}` : `/reservations/${created.id}`;
  redirect(`${dest}?notice=reservation-requested`);
}

export async function updateReservationAction(formData: FormData) {
  const user = await requirePermission("reservations.update");
  const id = textValue(formData.get("id"));
  const back = `/admin/reservations/${id}`;
  const rules = await serviceRules();
  const guestName = singleLine(textValue(formData.get("guestName")));
  const partySize = validatePartySize(textValue(formData.get("partySize")));
  const notes = textValue(formData.get("notes"));
  const status = textValue(formData.get("status"));
  const tableId = textValue(formData.get("tableId"));
  const slot = slotFromForm(formData, rules.timezone);
  if (!id) redirect("/admin/host?error=reservation-missing");
  if (validatePersonName(guestName)) redirect(`${back}?error=guest`);
  if (partySize === null) redirect(`${back}?error=party`);
  if (validateNotes(notes)) redirect(`${back}?error=notes`);
  if (!validateReservationStatus(status)) redirect(`${back}?error=status`);
  if (!slot) redirect(`${back}?error=slot`);
  const windowError = validateServiceWindow(slot.start, slot.end, rules);
  if (windowError) redirect(`${back}?error=${windowError}`);
  if (slot.start.getTime() > Date.now() + 60 * 24 * 60 * 60 * 1000) redirect(`${back}?error=horizon`);

  const result = await updateReservation({
    actorId: user.id,
    reservationId: id,
    guestName,
    partySize,
    start: slot.start,
    end: slot.end,
    notes,
    status,
    tableId: tableId || null,
  });
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  redirect(`${back}?notice=reservation-updated`);
}

export async function cancelReservationAction(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("id"));
  const desk = textValue(formData.get("return")) === "desk";
  if (desk && !can(user, "reservations.update")) redirect("/forbidden");
  const back = desk ? `/admin/reservations/${id}` : `/reservations/${id}`;
  if (!id) redirect(desk ? "/admin/host?error=reservation-missing" : "/reservations?error=reservation-missing");
  const result = await cancelReservation({ actorId: user.id, reservationId: id, asDesk: desk && isDeskRole(user.role) });
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  redirect(`${back}?notice=reservation-cancelled`);
}

export async function enqueueAssignAction(formData: FormData) {
  const user = await requirePermission("jobs.process");
  const id = textValue(formData.get("reservationId"));
  if (!id) {
    const count = await enqueueOpenRequests(user.id);
    redirect(`/admin/jobs?notice=jobs-queued&count=${count}`);
  }
  const job = await enqueueReservationAssign(id, user.id);
  if (!job) redirect("/admin/host?error=reservation-missing");
  const back = textValue(formData.get("return")) === "jobs" ? "/admin/jobs" : `/admin/reservations/${id}`;
  redirect(`${back}?notice=job-queued`);
}

export async function processJobsAction() {
  const user = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  const { writeAudit } = await import("@/lib/log");
  await writeAudit(
    user.id,
    "jobs.process",
    "Job",
    null,
    `Processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}.`,
  );
  redirect(`/admin/jobs?processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}
