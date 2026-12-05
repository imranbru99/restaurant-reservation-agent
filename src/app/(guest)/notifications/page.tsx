import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { markNotificationsReadAction } from "@/server/admin-actions";
import { requireUser } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { EmptyState, Flash, PageIntro, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Notifications", description: "In-app notices for your Harbor & Rye reservations and orders." };

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const rules = await serviceRules();
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div>
      <Flash notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Account" title="Notifications" lede="These stay on the desk. We do not send email or text from this app." />
      {notes.some((note) => !note.read) ? (
        <form action={markNotificationsReadAction} className="mb-4">
          <SubmitButton label="Mark all read" pendingLabel="Updating…" variant="ghost" />
        </form>
      ) : null}
      {notes.length === 0 ? (
        <EmptyState title="No notices" body="A new reservation or a status change will land here when notices are on." />
      ) : (
        <ul className="grid gap-3">
          {notes.map((note) => (
            <li key={note.id} className={panelClass}>
              <p className="text-sm text-muted">{formatWhen(note.createdAt, rules.timezone)}{note.read ? "" : " · unread"}</p>
              <h2 className="font-semibold">{note.title}</h2>
              <p className="mt-1 text-sm">{note.body}</p>
              {note.href ? (
                <Link className="mt-2 inline-block text-sm font-semibold text-brand" href={note.href}>
                  Open
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
