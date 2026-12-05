import type { Metadata } from "next";
import Link from "next/link";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, linkClass } from "@/components/styles";
import { Field, Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { registerAction } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Register" };
export const dynamic = "force-dynamic";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Register" title="Start with an empty line" lede="Registration creates a user. You add bullets after you sign in. The role cannot be chosen here." />
      <Flash error={firstQuery(query.error)} />
      <form action={registerAction} className="grid max-w-md gap-4">
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required />
        </Field>
        <Field label="Password">
          <input className={inputClass} name="password" type="password" autoComplete="new-password" required minLength={8} />
        </Field>
        <Field label="Confirm password">
          <input className={inputClass} name="confirm" type="password" autoComplete="new-password" required minLength={8} />
        </Field>
        <SubmitButton label="Create account" pendingLabel="Creating…" />
      </form>
      <p className="mt-6 text-sm">
        Already registered?{" "}
        <Link className={linkClass} href="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
}
