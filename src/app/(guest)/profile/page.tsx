import type { Metadata } from "next";
import { updateProfileAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { Field, Flash, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Profile", description: "Update the name and phone on your Harbor & Rye account." };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div className="max-w-xl">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Account" title="Profile" lede="The host uses this name when you leave the guest field blank on your own bookings. Email stays with the account." />
      <form action={updateProfileAction} className={`${panelClass} grid gap-4`}>
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} defaultValue={user.name} autoComplete="name" />
        </Field>
        <Field label="Phone" hint="Optional. Used if the host needs to reach you about a table.">
          <input className={inputClass} name="phone" maxLength={20} defaultValue={user.phone} autoComplete="tel" />
        </Field>
        <p className="text-sm text-muted">{user.email}</p>
        <SubmitButton label="Save profile" pendingLabel="Saving…" />
      </form>
    </div>
  );
}
