import type { Metadata } from "next";
import Link from "next/link";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { queryValue } from "@/lib/validators";
import { enqueueAssignAction, processJobsAction } from "@/server/reservation-actions";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, StatusBadge, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Jobs", description: "Reservation assignment jobs at Harbor & Rye." };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const rules = await serviceRules();
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: 40,
    include: { reservation: { select: { code: true, id: true } } },
  });
  return (
    <div>
      <Flash
        error={queryValue(query.error)}
        notice={queryValue(query.notice)}
        processed={queryValue(query.processed) || undefined}
        completed={queryValue(query.completed) || undefined}
        failed={queryValue(query.failed) || undefined}
      />
      <PageIntro
        eyebrow="Queue"
        title="Host-rule jobs"
        lede="RESERVATION_ASSIGN looks again for a free table. Run due jobs here, or from npm run jobs on the server."
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <form action={processJobsAction}>
          <SubmitButton label="Run due jobs" pendingLabel="Running…" />
        </form>
        <form action={enqueueAssignAction}>
          <SubmitButton label="Queue open requests" pendingLabel="Queuing…" variant="ghost" />
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <caption className="sr-only">Job queue</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-2 pr-3">When</th>
              <th className="py-2 pr-3">Type</th>
              <th className="py-2 pr-3">Reservation</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2">Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-b border-line align-top">
                <td className="py-3 pr-3">{formatWhen(job.createdAt, rules.timezone)}</td>
                <td className="py-3 pr-3">{job.type}</td>
                <td className="py-3 pr-3">
                  {job.reservation ? (
                    <Link className="font-semibold" href={`/admin/reservations/${job.reservation.id}`}>
                      {job.reservation.code}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="py-3 pr-3">
                  <StatusBadge value={job.status} />
                  <div className="text-muted">{labelOf(job.status)} · {job.attempts} tries</div>
                </td>
                <td className="py-3">{job.lastError || job.result || "Waiting"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {jobs.length === 0 ? <p className={`${panelClass} mt-4 text-sm`}>The queue is empty.</p> : null}
    </div>
  );
}
