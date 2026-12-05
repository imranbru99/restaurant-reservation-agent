import type { Metadata } from "next";
import { panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Features",
  description:
    "How Harbor & Rye assigns tables, prices pickup orders in cents, and lets the host turn auto-seat on or off.",
};

const features = [
  {
    title: "Inventory is the tables",
    body: "A reservation is not a headcount against a vague cap. It is a party, a start, an end, and either one table or none. Requested and seated holds block that table. Completed, cancelled, and no-show do not.",
  },
  {
    title: "The host rule",
    body: "When you request a table, the server looks for the smallest active table that seats the party and is free for the whole hold. A party of two gets Bar 1 before it gets the Rye Room. If nothing fits, the status stays requested and the note explains the wait.",
  },
  {
    title: "Auto-seat",
    body: "The setting autoSeatEnabled decides what happens after a table is found. On, the reservation is marked seated. Off, the table is suggested and the status stays requested until a host confirms. The same rule runs again from a RESERVATION_ASSIGN job.",
  },
  {
    title: "Pickup priced on the server",
    body: "You send quantities. The server reads the current price of each available dish, stores that unit price in cents on the line, and saves the total. A later menu change does not rewrite an order that was already placed. Unavailable dishes are rejected.",
  },
  {
    title: "The host board",
    body: "Hosts see the evening, move a party to seated, completed, cancelled, or no-show, and can point a reservation at a different free table. They can queue the host rule again when a table opens. Admins export the book as CSV.",
  },
  {
    title: "What this desk does not do",
    body: "There is no card processor and no courier network. Notifications stay inside the app. A note that says “window if you have it” is for the host to read. The rule does not parse zone wishes, and it does not split one party across two tables.",
  },
];

export default function FeaturesPage() {
  return (
    <article className="grid gap-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">How the desk works</p>
        <h1 className="mt-2 font-display text-5xl">A host rule, a menu, and a book</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">
          Guests request a table or a pickup bag. Hosts run the floor. Admins keep the roles, the menu, and the settings. The
          permissions live in the database, and a host cannot delete accounts or edit roles.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {features.map((feature) => (
          <section key={feature.title} className={panelClass}>
            <h2 className="font-display text-2xl">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{feature.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
