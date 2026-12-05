import { DURATIONS, ORDER_STATUSES, RESERVATION_STATUSES, ZONES } from "@/lib/constants";
import { centsToInput, money } from "@/lib/format";
import { formatClock } from "@/lib/time";
import { createOrderAction } from "@/server/order-actions";
import { createReservationAction } from "@/server/reservation-actions";
import { saveMenuItemAction, saveTableAction } from "@/server/catalog-actions";
import { savePostAction } from "@/server/admin-actions";
import { Field, inputClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export function ReservationForm({
  guestName,
  slots,
  minDate,
  maxDate,
  defaultDate,
  defaultDuration,
  returnTo,
}: {
  guestName: string;
  slots: string[];
  minDate: string;
  maxDate: string;
  defaultDate: string;
  defaultDuration: number;
  returnTo?: "desk";
}) {
  return (
    <form action={createReservationAction} className="grid gap-4">
      {returnTo ? <input type="hidden" name="return" value={returnTo} /> : null}
      <Field label="Guest name" hint="The name the host will call.">
        <input className={inputClass} name="guestName" required minLength={2} maxLength={80} defaultValue={guestName} autoComplete="name" />
      </Field>
      <Field label="Party size" hint="The largest table seats 10. A larger party stays requested if nothing fits.">
        <input className={inputClass} name="partySize" type="number" min={1} max={12} required defaultValue={2} />
      </Field>
      <Field label="Date">
        <input className={inputClass} name="date" type="date" required min={minDate} max={maxDate} defaultValue={defaultDate} />
      </Field>
      <Field label="Seating time">
        <select className={inputClass} name="time" required defaultValue={slots[0] ?? ""}>
          {slots.map((slot) => (
            <option key={slot} value={slot}>
              {formatClock(slot)}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Hold">
        <select className={inputClass} name="duration" defaultValue={String(defaultDuration)}>
          {DURATIONS.map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes} minutes
            </option>
          ))}
        </select>
      </Field>
      <Field label="Notes" hint="Allergies, a celebration, or a zone you prefer. The host reads this. The rule does not.">
        <textarea className={inputClass} name="notes" maxLength={500} rows={3} />
      </Field>
      <SubmitButton label="Request the table" pendingLabel="Checking the book…" />
    </form>
  );
}

export function OrderForm({
  guestName,
  items,
  returnTo,
}: {
  guestName: string;
  items: { id: string; name: string; section: string; priceCents: number; description: string }[];
  returnTo?: "desk";
}) {
  return (
    <form action={createOrderAction} className="grid gap-4">
      {returnTo ? <input type="hidden" name="return" value={returnTo} /> : null}
      <Field label="Name for the bag">
        <input className={inputClass} name="guestName" required minLength={2} maxLength={80} defaultValue={guestName} autoComplete="name" />
      </Field>
      <fieldset className="grid gap-3">
        <legend className="text-sm font-semibold">Available dishes</legend>
        {items.map((item) => (
          <label key={item.id} className="grid grid-cols-[1fr_6rem] items-center gap-3 rounded-xl border border-line bg-bg px-3 py-2">
            <span>
              <span className="block font-semibold">{item.name}</span>
              <span className="text-sm text-muted">
                {item.section} · {money(item.priceCents)}
              </span>
            </span>
            <input className={inputClass} name={`qty_${item.id}`} type="number" min={0} max={20} defaultValue={0} aria-label={`Quantity for ${item.name}`} />
          </label>
        ))}
      </fieldset>
      <Field label="Notes for the kitchen">
        <textarea className={inputClass} name="notes" maxLength={500} rows={3} />
      </Field>
      <SubmitButton label="Place pickup order" pendingLabel="Pricing the order…" />
    </form>
  );
}

export function MenuForm({
  item,
}: {
  item?: { id: string; name: string; section: string; description: string; priceCents: number; available: boolean };
}) {
  return (
    <form action={saveMenuItemAction} className="grid gap-4">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <Field label="Dish">
        <input className={inputClass} name="name" required minLength={2} maxLength={80} defaultValue={item?.name ?? ""} />
      </Field>
      <Field label="Section" hint="Raw, Hearth, Sides, Dessert, or Bar.">
        <input className={inputClass} name="section" required minLength={2} maxLength={40} defaultValue={item?.section ?? "Hearth"} />
      </Field>
      <Field label="Description">
        <input className={inputClass} name="description" maxLength={300} defaultValue={item?.description ?? ""} />
      </Field>
      <Field label="Price in dollars">
        <input className={inputClass} name="price" required inputMode="decimal" defaultValue={item ? centsToInput(item.priceCents) : ""} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="available" value="yes" defaultChecked={item ? item.available : true} />
        Available for pickup and on the public menu as in stock
      </label>
      <SubmitButton label={item ? "Save dish" : "Add dish"} pendingLabel="Saving…" />
    </form>
  );
}

export function TableForm({
  table,
}: {
  table?: { id: string; name: string; seats: number; zone: string; active: boolean };
}) {
  return (
    <form action={saveTableAction} className="grid gap-4">
      {table ? <input type="hidden" name="id" value={table.id} /> : null}
      <Field label="Table name">
        <input className={inputClass} name="name" required minLength={2} maxLength={40} defaultValue={table?.name ?? ""} />
      </Field>
      <Field label="Seats">
        <input className={inputClass} name="seats" type="number" min={1} max={20} required defaultValue={table?.seats ?? 2} />
      </Field>
      <Field label="Zone">
        <select className={inputClass} name="zone" defaultValue={table?.zone ?? "Dining"}>
          {ZONES.map((zone) => (
            <option key={zone} value={zone}>
              {zone}
            </option>
          ))}
        </select>
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="yes" defaultChecked={table ? table.active : true} />
        Active on the floor
      </label>
      <SubmitButton label={table ? "Save table" : "Add table"} pendingLabel="Saving…" />
    </form>
  );
}

export function BlogForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  return (
    <form action={savePostAction} className="grid gap-4">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <Field label="Title">
        <input className={inputClass} name="title" required minLength={4} maxLength={140} defaultValue={post?.title ?? ""} />
      </Field>
      <Field label="Slug" hint="Leave blank on a new post and the title becomes the slug.">
        <input className={inputClass} name="slug" maxLength={80} defaultValue={post?.slug ?? ""} />
      </Field>
      <Field label="Excerpt">
        <textarea className={inputClass} name="excerpt" required minLength={20} maxLength={280} rows={3} defaultValue={post?.excerpt ?? ""} />
      </Field>
      <Field label="Article" hint="Separate paragraphs with a blank line.">
        <textarea className={inputClass} name="content" required minLength={40} maxLength={20000} rows={14} defaultValue={post?.content ?? ""} />
      </Field>
      <Field label="Author">
        <input className={inputClass} name="authorName" required minLength={2} maxLength={80} defaultValue={post?.authorName ?? ""} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" value="yes" defaultChecked={post ? post.published : false} />
        Published on the public blog
      </label>
      <SubmitButton label={post ? "Save post" : "Create post"} pendingLabel="Saving…" />
    </form>
  );
}

export function StatusOptions({ kind, current }: { kind: "reservation" | "order"; current: string }) {
  const values = kind === "reservation" ? RESERVATION_STATUSES : ORDER_STATUSES;
  return (
    <>
      {values.map((status) => (
        <option key={status} value={status}>
          {status}
          {status === current ? " (current)" : ""}
        </option>
      ))}
    </>
  );
}
