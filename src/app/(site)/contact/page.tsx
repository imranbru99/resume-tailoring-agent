import type { Metadata } from "next";
import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { Field, Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { contactAction } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Contact" };
export const dynamic = "force-dynamic";

export default async function ContactPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  return (
    <div>
      <PageIntro
        kicker="Contact"
        title="Write the desk"
        lede="The message is stored for an admin or a staff member to read. Fit Line does not send email from this form."
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={contactAction} className="grid max-w-xl gap-4">
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required />
        </Field>
        <Field label="Subject">
          <input className={inputClass} name="subject" required minLength={3} maxLength={120} />
        </Field>
        <Field label="Message">
          <textarea className={inputClass} name="message" required minLength={10} rows={6} />
        </Field>
        <SubmitButton label="Send message" pendingLabel="Sending…" />
      </form>
    </div>
  );
}
