import type { Metadata } from "next";
import { can } from "@/lib/permissions";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { createUserAction } from "@/server/admin-actions";
import { Field, Flash, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "New account", description: "Create a Harbor & Rye account." };

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.write");
  const query = await searchParams;
  const mayAssign = can(actor, "roles.write");
  return (
    <div className="max-w-xl">
      <Flash error={queryValue(query.error)} />
      <PageIntro
        eyebrow="Desk"
        title="New account"
        lede={mayAssign ? "Choose guest, host, or admin." : "Hosts can open guest accounts only."}
      />
      <form action={createUserAction} className={`${panelClass} grid gap-4`}>
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required maxLength={120} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" maxLength={20} />
        </Field>
        <Field label="Temporary password">
          <input className={inputClass} name="password" type="password" required minLength={8} maxLength={72} />
        </Field>
        {mayAssign ? (
          <Field label="Role">
            <select className={inputClass} name="role" defaultValue="USER">
              <option value="USER">Guest</option>
              <option value="STAFF">Host</option>
              <option value="ADMIN">Admin</option>
            </select>
          </Field>
        ) : (
          <input type="hidden" name="role" value="USER" />
        )}
        <SubmitButton label="Create account" pendingLabel="Creating…" />
      </form>
    </div>
  );
}
