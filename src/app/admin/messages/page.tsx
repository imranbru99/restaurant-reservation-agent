import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { requirePermission } from "@/server/session";
import { PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "Messages", description: "Contact notes sent to Harbor & Rye." };

export default async function MessagesPage() {
  await requirePermission("messages.read");
  const rules = await serviceRules();
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <div>
      <PageIntro eyebrow="Site" title="Contact messages" lede="Notes from the public form stay on the desk. They are not turned into reservations by themselves." />
      <ul className="grid gap-3">
        {messages.map((message) => (
          <li key={message.id} className={panelClass}>
            <p className="text-sm text-muted">
              {formatWhen(message.createdAt, rules.timezone)} · {message.email}
            </p>
            <h2 className="font-display text-2xl">{message.subject}</h2>
            <p className="text-sm font-semibold">{message.name}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{message.message}</p>
          </li>
        ))}
      </ul>
      {messages.length === 0 ? <p className="text-sm text-muted">No messages yet.</p> : null}
    </div>
  );
}
