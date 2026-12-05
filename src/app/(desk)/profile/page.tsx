import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { Field, Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { saveProfileAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Profile" title={user.name} lede="The headline is a label for you. It is not a resume bullet and it is not searched for phrases." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={saveProfileAction} className="grid max-w-xl gap-4">
        <Field label="Name">
          <input className={inputClass} name="name" required defaultValue={user.name} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" defaultValue={user.phone} />
        </Field>
        <Field label="Address">
          <input className={inputClass} name="address" defaultValue={user.address} />
        </Field>
        <Field label="Headline">
          <input className={inputClass} name="headline" defaultValue={user.headline} maxLength={180} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="notifyOnDraft" value="yes" defaultChecked={user.notifyOnDraft} />
          Write a notice when TAILOR_DRAFT finishes
        </label>
        <SubmitButton label="Save profile" />
      </form>
    </div>
  );
}
