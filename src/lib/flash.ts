export const ERRORS: Record<string, string> = {
  credentials: "Email or password does not match.",
  email: "Enter a valid email address.",
  password: "Use a password between 8 and 72 characters.",
  "password-match": "The new password and confirmation do not match.",
  "password-current": "The current password does not match.",
  name: "Enter a name between 2 and 80 characters.",
  phone: "Phone numbers use 7 to 20 digits, spaces, or + ( ) . - characters.",
  taken: "That email is already registered.",
  inactive: "This account is inactive. Ask an admin to restore it.",
  fields: "Check the form and try again.",
  forbidden: "Your role cannot do that.",
  guest: "Enter the guest name.",
  party: "Party size must be a whole number from 1 to 12.",
  slot: "Choose a seating time.",
  duration: "Choose a hold of 60, 90, or 120 minutes.",
  window: "The seating must start at or after opening and finish by closing, on the same evening.",
  past: "That seating time has already passed.",
  started: "Call the host to cancel a seating that has already begun.",
  horizon: "Reservations open up to 60 days ahead.",
  notes: "Notes must be 500 characters or fewer.",
  "reservation-missing": "That reservation is not on your book.",
  "reservation-closed": "This reservation can no longer be changed that way.",
  table: "Choose an active table.",
  "table-fit": "That table does not seat this party.",
  "table-busy": "That table is already held for an overlapping reservation.",
  "table-name": "Enter a table name between 2 and 40 characters.",
  "table-taken": "A table with that name is already on the floor.",
  "table-used": "This table is on a reservation. Mark it inactive instead of deleting it.",
  seats: "Seats must be a whole number from 1 to 20.",
  zone: "Choose a zone.",
  "menu-name": "Enter a dish name between 2 and 80 characters.",
  section: "Enter a menu section between 2 and 40 characters.",
  price: "Enter a price from 0.00 to 100000.00.",
  description: "The description must be 300 characters or fewer.",
  "menu-used": "This dish is on a past order. Mark it unavailable instead of deleting it.",
  "order-empty": "Add at least one available dish.",
  "order-item": "One of those dishes is no longer available.",
  qty: "Quantities must be whole numbers from 1 to 20.",
  "order-missing": "That order is not on your account.",
  "order-status": "That status change is not allowed from the current state.",
  "order-closed": "This order can no longer be cancelled.",
  "user-missing": "That account was not found.",
  "user-self": "You cannot delete or deactivate your own account.",
  "user-last-admin": "The restaurant must keep at least one active admin.",
  "user-has-history": "This account has reservations or orders. Deactivate it instead of deleting it.",
  "user-role": "Hosts can create guest accounts. Only an admin can assign a role.",
  slug: "Use a slug of lowercase letters, numbers, and hyphens.",
  "slug-taken": "That slug is already used.",
  title: "Enter a title between 4 and 140 characters.",
  excerpt: "Enter an excerpt between 20 and 280 characters.",
  content: "Enter the article, up to 20,000 characters.",
  author: "Enter the author name.",
  quote: "Enter a quote between 12 and 400 characters.",
  "plan-name": "Enter the offer name.",
  "plan-price": "Enter the price as guests should read it.",
  features: "Add at least one line, and keep the list under 2,000 characters.",
  setting: "Check the service hours and the hold length.",
  subject: "Enter a subject between 3 and 120 characters.",
  message: "Enter a message between 10 and 4,000 characters.",
  confirm: "Confirm the deletion before continuing.",
  status: "Choose a valid status.",
  role: "Choose a role.",
  "media-path": "Path must look like /media/name.svg and the file must already live in the site.",
  "media-name": "Enter a media name.",
  "media-taken": "That path is already cataloged.",
  "sort-order": "Sort order must be a whole number from 0 to 999.",
};

export const NOTICES: Record<string, string> = {
  registered: "Account created. You are signed in.",
  "profile-saved": "Profile saved.",
  "password-changed": "Password changed.",
  "settings-saved": "Notification preference saved.",
  "contact-sent": "Message received. The host desk stores it with the other notes.",
  "reservation-requested": "Reservation requested. The host rule has already looked for a table.",
  "reservation-updated": "Reservation updated.",
  "reservation-cancelled": "Reservation cancelled. The table is free for that time.",
  "order-placed": "Pickup order placed. The total was calculated from the current menu.",
  "order-updated": "Order updated.",
  "order-cancelled": "Order cancelled.",
  saved: "Changes saved.",
  created: "Record created.",
  deleted: "Record deleted.",
  "desk-settings-saved": "Restaurant settings saved.",
  "notifications-read": "Notifications marked read.",
  "job-queued": "Host-rule job queued.",
  "jobs-queued": "Host-rule jobs queued for open requests.",
  "role-saved": "Role permissions saved.",
};

export function flashError(code: string | undefined) {
  if (!code) return null;
  return ERRORS[code] ?? null;
}

export function flashNotice(code: string | undefined) {
  if (!code) return null;
  return NOTICES[code] ?? null;
}

export function jobSummary(processed: string | undefined, completed: string | undefined, failed: string | undefined) {
  if (processed === undefined) return null;
  const values = [processed, completed ?? "0", failed ?? "0"].map((item) => Number(item));
  if (values.some((item) => !Number.isInteger(item) || item < 0 || item > 1000)) return null;
  const [ran, done, bad] = values;
  return `Processed ${ran} due job${ran === 1 ? "" : "s"}: ${done} completed, ${bad} failed.`;
}
