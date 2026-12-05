import type { Metadata } from "next";
import Link from "next/link";
import { loginAction } from "@/server/auth-actions";
import { Field, Flash, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { queryValue, safeNext } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Harbor & Rye to request a table or check a pickup order.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const nextPath = safeNext(queryValue(query.next) || "/dashboard");
  return (
    <article className="mx-auto max-w-md">
      <h1 className="font-display text-4xl">Sign in</h1>
      <p className="mt-2 text-sm text-muted">Guests land on their book. Hosts and admins land on the desk.</p>
      <Flash error={queryValue(query.error)} />
      <form action={loginAction} className={`${panelClass} mt-6 grid gap-4`}>
        <input type="hidden" name="next" value={nextPath} />
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required autoComplete="username" maxLength={120} />
        </Field>
        <Field label="Password">
          <input className={inputClass} name="password" type="password" required autoComplete="current-password" minLength={8} maxLength={72} />
        </Field>
        <SubmitButton label="Sign in" pendingLabel="Checking…" />
      </form>
      <p className="mt-4 text-sm">
        New here? <Link className="font-semibold text-brand" href="/register">Create a guest account</Link>
      </p>
    </article>
  );
}
