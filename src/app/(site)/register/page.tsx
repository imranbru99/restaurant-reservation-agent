import type { Metadata } from "next";
import Link from "next/link";
import { registerAction } from "@/server/auth-actions";
import { Field, Flash, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { queryValue } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Register as a Harbor & Rye guest to request reservations and place pickup orders.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  return (
    <article className="mx-auto max-w-md">
      <h1 className="font-display text-4xl">Create a guest account</h1>
      <p className="mt-2 text-sm text-muted">Registration opens a guest book. Host and admin accounts are issued by the desk.</p>
      <Flash error={queryValue(query.error)} />
      <form action={registerAction} className={`${panelClass} mt-6 grid gap-4`}>
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required maxLength={120} autoComplete="email" />
        </Field>
        <Field label="Password">
          <input className={inputClass} name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
        </Field>
        <Field label="Confirm password">
          <input className={inputClass} name="confirm" type="password" required minLength={8} maxLength={72} autoComplete="new-password" />
        </Field>
        <SubmitButton label="Create account" pendingLabel="Creating…" />
      </form>
      <p className="mt-4 text-sm">
        Already booked with us? <Link className="font-semibold text-brand" href="/login">Sign in</Link>
      </p>
    </article>
  );
}
