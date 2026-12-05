import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Reservation holds, pickup windows, and house rules for Harbor & Rye.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto grid max-w-3xl gap-4 text-base leading-7">
      <h1 className="font-display text-5xl">Terms</h1>
      <p>
        These terms cover reservations and pickup orders at Harbor & Rye, 18 Commercial Wharf, Portland, Maine. Placing a
        request or an order means you have read them.
      </p>
      <h2 className="font-display text-3xl">Reservations</h2>
      <p>
        A request asks the host rule for one table that seats your party and is free from the start until the end of the
        hold. Holds are 60, 90, or 120 minutes and must finish by closing. If a table is free, it is held for you. If
        auto-seat is on, the book marks you seated. If it is off, a host still has to confirm. If no table fits, the
        request stays requested and the note says so. That is not a promise that a table will appear later.
      </p>
      <p>
        Please arrive within 15 minutes of the start. After that the host may mark a no-show and release the table. You
        can cancel a future requested or seated reservation from your account. Once the seating time has started, call the
        desk. We do not split one party across two tables from this form. Parties larger than every table stay on the wait
        list.
      </p>
      <h2 className="font-display text-3xl">Pickup</h2>
      <p>
        Pickup orders use the available menu. The total is computed on the server in cents from the prices at that moment.
        We do not deliver. When the kitchen marks an order ready, collect it from the wharf-side door under the name on the
        bag. You can cancel only while the order is still new. There is no card charge on this desk. Pay when you collect
        the bag, at the prices stored on the ticket.
      </p>
      <h2 className="font-display text-3xl">Accounts</h2>
      <p>
        Guest registration creates a guest role. Keep the password to yourself. We may deactivate an account that abuses the
        book. Hosts and admins are responsible for the notes they write about a party.
      </p>
      <h2 className="font-display text-3xl">The room</h2>
      <p>
        The menu can change when the harbor delivery is short. A dish marked unavailable cannot be added to a new pickup
        order. Allergies belong in the reservation or order notes. The kitchen reads them. The software does not screen them.
      </p>
    </article>
  );
}
