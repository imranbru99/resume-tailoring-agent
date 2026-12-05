import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { Field, Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { changePasswordAction, saveOwnEmailAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AccountPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Account" title="Sign-in details" lede={`${user.email} · ${user.role}. Changing the email does not rewrite the cookie until you sign in again.`} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={saveOwnEmailAction} className={`${panelClass} grid max-w-xl gap-4`}>
        <h2 className="font-display text-2xl text-navy">Email</h2>
        <Field label="New email">
          <input className={inputClass} name="email" type="email" required defaultValue={user.email} />
        </Field>
        <Field label="Current password">
          <input className={inputClass} name="current" type="password" autoComplete="current-password" required />
        </Field>
        <SubmitButton label="Update email" />
      </form>
      <form action={changePasswordAction} className={`${panelClass} grid max-w-xl gap-4`}>
        <h2 className="font-display text-2xl text-navy">Password</h2>
        <Field label="Current password">
          <input className={inputClass} name="current" type="password" autoComplete="current-password" required />
        </Field>
        <Field label="New password">
          <input className={inputClass} name="password" type="password" autoComplete="new-password" required minLength={8} />
        </Field>
        <Field label="Confirm">
          <input className={inputClass} name="confirm" type="password" autoComplete="new-password" required minLength={8} />
        </Field>
        <SubmitButton label="Change password" />
      </form>
    </div>
  );
}
