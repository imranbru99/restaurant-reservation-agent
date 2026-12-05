import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { queryValue } from "@/lib/validators";
import { deleteUserAction, updateUserAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { SubmitButton } from "@/components/submit-button";
import { ConfirmDelete, Field, Flash, PageIntro, inputClass, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "Edit account", description: "Update a Harbor & Rye account." };

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.write");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const mayAssign = can(actor, "roles.write");
  return (
    <div className="grid max-w-xl gap-4">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow={labelOf(user.role.name)} title={user.name} lede={user.email} />
      <form action={updateUserAction} className={`${panelClass} grid gap-4`}>
        <input type="hidden" name="id" value={user.id} />
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} defaultValue={user.name} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" maxLength={20} defaultValue={user.phone} />
        </Field>
        <Field label="New password" hint="Leave blank to keep the current password.">
          <input className={inputClass} name="password" type="password" minLength={8} maxLength={72} autoComplete="new-password" />
        </Field>
        {mayAssign ? (
          <Field label="Role">
            <select className={inputClass} name="role" defaultValue={user.role.name}>
              <option value="USER">Guest</option>
              <option value="STAFF">Host</option>
              <option value="ADMIN">Admin</option>
            </select>
          </Field>
        ) : (
          <p className="text-sm text-muted">Role stays {labelOf(user.role.name)}. Hosts cannot change roles.</p>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" value="yes" defaultChecked={user.active} />
          Active
        </label>
        <SubmitButton label="Save account" pendingLabel="Saving…" />
      </form>
      {can(actor, "users.delete") ? (
        <div className={panelClass}>
          <h2 className="mb-3 font-display text-2xl">Delete account</h2>
          <ConfirmDelete
            action={deleteUserAction}
            id={user.id}
            label="Delete account"
            hint="This removes the login. Accounts with reservations or orders must be deactivated instead."
          />
        </div>
      ) : null}
    </div>
  );
}
