import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { queryValue } from "@/lib/validators";
import { markNotificationsReadAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Notifications", description: "Notices across Harbor & Rye accounts." };

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("notifications.read");
  const query = await searchParams;
  const rules = await serviceRules();
  const notes = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <Flash notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Desk" title="Notifications" lede="In-app notices for guests and the desk. Nothing is emailed from here." />
      <form action={markNotificationsReadAction} className="mb-4">
        <input type="hidden" name="scope" value="all" />
        <SubmitButton label="Mark every notice read" pendingLabel="Updating…" variant="ghost" />
      </form>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <caption className="sr-only">All notifications</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-2 pr-3">When</th>
              <th className="py-2 pr-3">Account</th>
              <th className="py-2 pr-3">Title</th>
              <th className="py-2">Read</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id} className="border-b border-line align-top">
                <td className="py-3 pr-3">{formatWhen(note.createdAt, rules.timezone)}</td>
                <td className="py-3 pr-3">{note.user.name}</td>
                <td className="py-3 pr-3">
                  <div className="font-semibold">{note.title}</div>
                  <div className="text-muted">{note.body}</div>
                </td>
                <td className="py-3">{note.read ? "Read" : "Unread"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
