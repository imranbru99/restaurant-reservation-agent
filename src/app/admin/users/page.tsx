import type { Metadata } from "next";
import Link from "next/link";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, btnPrimary } from "@/components/ui";

export const metadata: Metadata = { title: "Users", description: "Accounts at Harbor & Rye." };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({
    orderBy: { name: "asc" },
    include: { role: true },
  });
  return (
    <div>
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro
        eyebrow="Desk"
        title="Users"
        lede={
          can(actor, "users.delete")
            ? "Admins can remove an account that has no reservations or orders."
            : "Hosts can update guest details. They cannot delete accounts or change roles."
        }
      />
      {can(actor, "users.write") ? (
        <Link className={`${btnPrimary} mb-4`} href="/admin/users/new">
          Add an account
        </Link>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <caption className="sr-only">User directory</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-2 pr-3">Name</th>
              <th className="py-2 pr-3">Email</th>
              <th className="py-2 pr-3">Role</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-line">
                <td className="py-3 pr-3">
                  <Link className="font-semibold" href={`/admin/users/${user.id}`}>
                    {user.name}
                  </Link>
                </td>
                <td className="py-3 pr-3">{user.email}</td>
                <td className="py-3 pr-3">{labelOf(user.role.name)}</td>
                <td className="py-3">{user.active ? "Active" : "Inactive"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
