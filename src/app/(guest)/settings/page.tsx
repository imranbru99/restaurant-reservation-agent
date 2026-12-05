import type { Metadata } from "next";
import { changePasswordAction, updateSettingsAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { Field, Flash, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Settings", description: "Notification preference and password for your Harbor & Rye account." };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div className="grid max-w-xl gap-6">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Account" title="Settings" lede="Notices stay in the app. Turn them off if you only want to check the book yourself." />
      <form action={updateSettingsAction} className={`${panelClass} grid gap-4`}>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="notifyOnStatus" value="yes" defaultChecked={user.notifyOnStatus} />
          <span>Notify me when a reservation or pickup order changes status.</span>
        </label>
        <SubmitButton label="Save preference" pendingLabel="Saving…" />
      </form>
      <form action={changePasswordAction} className={`${panelClass} grid gap-4`}>
        <h2 className="font-display text-2xl">Password</h2>
        <Field label="Current password">
          <input className={inputClass} name="current" type="password" required autoComplete="current-password" />
        </Field>
        <Field label="New password">
          <input className={inputClass} name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
        </Field>
        <Field label="Confirm new password">
          <input className={inputClass} name="confirm" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
        </Field>
        <SubmitButton label="Change password" pendingLabel="Updating…" />
      </form>
    </div>
  );
}
