export const RESERVATION_STATUSES = ["requested", "seated", "completed", "cancelled", "no-show"] as const;
export const ORDER_STATUSES = ["new", "preparing", "ready", "collected", "cancelled"] as const;
export const ORDER_TYPE = "pickup";
export const DURATIONS = [60, 90, 120] as const;
export const ZONES = ["Bar", "Window", "Dining", "Private"] as const;
export const SECTION_ORDER = ["Raw", "Hearth", "Sides", "Dessert", "Bar"] as const;
export const JOB_STATUSES = ["pending", "processing", "completed", "failed"] as const;
export const BLOCKING_STATUSES = ["requested", "seated"] as const;
export const HOST_PREFIX = "[host] ";

export const WAIT_NOTE =
  "No table is free for this party and time. The request stays on the book until a table opens or the guest cancels.";

export function seatNote(table: { name: string; seats: number; zone: string }) {
  return `Seated at ${table.name} (${table.seats} seats, ${table.zone}).`;
}

export function suggestNote(table: { name: string; seats: number; zone: string }) {
  return `Suggested ${table.name} (${table.seats} seats, ${table.zone}). The host still needs to mark the party seated.`;
}

export const RESERVATION_TRANSITIONS: Record<string, readonly string[]> = {
  requested: ["requested", "seated", "cancelled", "no-show"],
  seated: ["seated", "completed", "cancelled", "no-show"],
  completed: ["completed"],
  cancelled: ["cancelled"],
  "no-show": ["no-show"],
};

export const ORDER_TRANSITIONS: Record<string, readonly string[]> = {
  new: ["new", "preparing", "cancelled"],
  preparing: ["preparing", "ready", "cancelled"],
  ready: ["ready", "collected", "cancelled"],
  collected: ["collected"],
  cancelled: ["cancelled"],
};

const LABELS: Record<string, string> = {
  requested: "Requested",
  seated: "Seated",
  completed: "Completed",
  cancelled: "Cancelled",
  "no-show": "No-show",
  new: "New",
  preparing: "Preparing",
  ready: "Ready",
  collected: "Collected",
  pickup: "Pickup",
  pending: "Pending",
  processing: "Processing",
  failed: "Failed",
  ADMIN: "Admin",
  STAFF: "Host",
  USER: "Guest",
};

export function labelOf(value: string) {
  return LABELS[value] ?? value;
}
