import type { Metadata } from "next";
import Link from "next/link";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, linkClass } from "@/components/styles";
import { Field, Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { loginAction } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const nextPath = firstQuery(query.next) || "/desk";
  return (
    <div>
      <PageIntro kicker="Sign in" title="Open your line" lede="Admin, staff, and the seeded writer each have an account. A new registration becomes a user." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={loginAction} className="grid max-w-md gap-4">
        <input type="hidden" name="next" value={nextPath} />
        <Field label="Email">
          <input className={inputClass} name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password">
          <input className={inputClass} name="password" type="password" autoComplete="current-password" required />
        </Field>
        <SubmitButton label="Sign in" pendingLabel="Signing in…" />
      </form>
      <p className="mt-6 text-sm">
        Need an account?{" "}
        <Link className={linkClass} href="/register">
          Register
        </Link>
      </p>
      <div className="mt-6 max-w-md border border-line bg-elev p-4 text-sm leading-6">
        <p>admin@fitline.test / Admin12345!</p>
        <p>staff@fitline.test / Staff12345!</p>
        <p>user@fitline.test / User12345!</p>
      </div>
    </div>
  );
}
