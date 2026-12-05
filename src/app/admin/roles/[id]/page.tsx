import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PERMISSIONS, can } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { queryValue } from "@/lib/validators";
import { updateRoleAction } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";
import { Flash, PageIntro, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Role permissions", description: "Permissions for a Harbor & Rye role." };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } } },
  });
  if (!role) notFound();
  const held = new Set(role.permissions.map((row) => row.permission.key));
  const editable = can(actor, "roles.write");
  return (
    <div className="max-w-3xl">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Role" title={role.name} lede={role.description} />
      <form action={updateRoleAction} className={`${panelClass} grid gap-3`}>
        <input type="hidden" name="id" value={role.id} />
        {PERMISSIONS.map((permission) => {
          const locked =
            (role.name === "STAFF" && (permission.key === "users.delete" || permission.key === "roles.write")) ||
            (role.name === "USER" &&
              permission.key !== "reservations.read.own" &&
              permission.key !== "reservations.create" &&
              permission.key !== "orders.read.own" &&
              permission.key !== "orders.create");
          return (
            <label key={permission.key} className="flex items-start gap-2 text-sm">
              <input
                className="mt-1"
                type="checkbox"
                name="perm"
                value={permission.key}
                defaultChecked={held.has(permission.key)}
                disabled={!editable || locked}
              />
              <span>
                <span className="font-semibold">{permission.name}</span>
                <span className="block text-muted">
                  {permission.description}
                  {locked ? " Locked for this role." : ""}
                </span>
              </span>
            </label>
          );
        })}
        {editable ? <SubmitButton label="Save permissions" pendingLabel="Saving…" /> : <p className="text-sm text-muted">Hosts cannot edit roles.</p>}
      </form>
    </div>
  );
}
