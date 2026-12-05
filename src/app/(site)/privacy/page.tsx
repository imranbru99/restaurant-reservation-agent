import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Harbor & Rye stores when you reserve a table, place a pickup order, or write the host desk.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto grid max-w-3xl gap-4 text-base leading-7">
      <h1 className="font-display text-5xl">Privacy</h1>
      <p>
        Harbor & Rye keeps the details needed to seat you and to hand you a bag. This page describes that book. It is the
        policy for the restaurant at 18 Commercial Wharf, Portland, Maine, and for this reservation desk.
      </p>
      <h2 className="font-display text-3xl">What we store</h2>
      <p>
        An account holds your name, email, an optional phone number, a password hash, and whether you want in-app notices
        when a reservation or order changes. A reservation holds the guest name, party size, start, end, table if one was
        found, status, and notes. A pickup order holds the guest name, the lines, the unit price in cents at the time you
        ordered, the total in cents, and the kitchen status. Contact messages hold the name, email, subject, and note you
        typed. The audit log records who changed the book.
      </p>
      <h2 className="font-display text-3xl">What we do not store</h2>
      <p>
        We do not take card numbers. There is no payment processor on this desk. We do not share the book with a delivery
        network, because we do not deliver. We do not sell guest lists. Passwords are hashed. The session cookie is httpOnly
        and is not readable by page scripts.
      </p>
      <h2 className="font-display text-3xl">Who can see it</h2>
      <p>
        You can see your own reservations and orders. Hosts can see the book, the kitchen tickets, and the menu. Admins can
        also change roles and remove accounts that have no history. A host cannot delete users or edit role permissions.
      </p>
      <h2 className="font-display text-3xl">How long it stays</h2>
      <p>
        Reservations and orders stay so the floor can answer a question about a past Friday. You can ask the desk to
        deactivate an account. If the account has reservations or orders, we deactivate it instead of erasing the history
        the kitchen and the book still rely on. Write host@harborandrye.test for that request.
      </p>
      <h2 className="font-display text-3xl">Cookies</h2>
      <p>
        The session cookie keeps you signed in for seven days. A theme choice is stored in this browser only, not on the
        server. We do not run advertising cookies.
      </p>
    </article>
  );
}
