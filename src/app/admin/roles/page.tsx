import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "Roles", description: "Roles on the Harbor & Rye desk." };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { users: true, permissions: true } } },
  });
  return (
    <div>
      <PageIntro
        eyebrow="Desk"
        title="Roles"
        lede={
          can(actor, "roles.write")
            ? "Admin can change which permissions a role holds. The host role cannot receive delete-user or edit-role."
            : "You can read the role list. Hosts cannot change permissions."
        }
      />
      <ul className="grid gap-3">
        {roles.map((role) => (
          <li key={role.id}>
            <Link className="block rounded-2xl border border-line bg-elev p-4" href={`/admin/roles/${role.id}`}>
              <span className="font-display text-2xl">{role.name}</span>
              <span className="mt-1 block text-sm text-muted">
                {role.description} · {role._count.permissions} permissions · {role._count.users} accounts
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
