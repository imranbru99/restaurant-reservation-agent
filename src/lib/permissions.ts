export const PERMISSIONS = [
  {
    key: "reservations.read.own",
    name: "Read own reservations",
    description: "View reservations booked on the signed-in account.",
  },
  {
    key: "reservations.create",
    name: "Request reservations",
    description: "Ask for a table against live inventory.",
  },
  {
    key: "reservations.read.all",
    name: "Read the host book",
    description: "View every reservation.",
  },
  {
    key: "reservations.update",
    name: "Update reservations",
    description: "Seat, complete, cancel, or move a reservation.",
  },
  {
    key: "reservations.export",
    name: "Export reservations",
    description: "Download the reservation book as CSV.",
  },
  {
    key: "orders.read.own",
    name: "Read own orders",
    description: "View pickup orders placed on the signed-in account.",
  },
  {
    key: "orders.create",
    name: "Place pickup orders",
    description: "Order available menu items for pickup.",
  },
  {
    key: "orders.read.all",
    name: "Read all orders",
    description: "View every pickup order.",
  },
  {
    key: "orders.update",
    name: "Update orders",
    description: "Move a pickup order through the kitchen.",
  },
  {
    key: "menu.write",
    name: "Edit the menu",
    description: "Create, edit, and retire menu items.",
  },
  {
    key: "tables.write",
    name: "Edit tables",
    description: "Create, edit, and retire tables.",
  },
  {
    key: "users.read",
    name: "Read users",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit users",
    description: "Create and update accounts. Does not include deletion.",
  },
  {
    key: "users.delete",
    name: "Delete users",
    description: "Remove accounts. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change role permissions and assign roles. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the host-rule job queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Queue and run reservation assignment jobs.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change restaurant settings and the auto-seat flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit blog posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit dining offers and guest quotes.",
  },
  {
    key: "notifications.read",
    name: "Read all notifications",
    description: "View notifications across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages from the public contact form.",
  },
  {
    key: "media.write",
    name: "Edit media records",
    description: "Catalog house artwork used on the site.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = [
  "reservations.read.own",
  "reservations.create",
  "orders.read.own",
  "orders.create",
];

const STAFF_BLOCKED = new Set<string>(STAFF_EXCLUDED);

export function can(user: { role: string; permissions: string[] }, permission: string) {
  if (user.role === "STAFF" && STAFF_BLOCKED.has(permission)) return false;
  if (user.role === "ADMIN") return true;
  return user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
