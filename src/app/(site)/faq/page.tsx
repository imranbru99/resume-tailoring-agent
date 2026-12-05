import type { Metadata } from "next";
import { panelClass } from "@/components/styles";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "FAQ" };
export const dynamic = "force-dynamic";

const items = [
  ["Does Fit Line write new bullets?", "No. A draft is a reorder of active bullets already stored for that person."],
  ["Will it invent an employer?", "No. Numbered lines use the employer field on a bullet. The company on the job post is labeled as the posting company."],
  ["Why is 4 of 6 shown as 67?", "4 divided by 6 is 0.666… times 100 is 66.666… Fit Line rounds to the nearest whole number, which is 67. The fraction is shown beside the percent."],
  ["What is TAILOR_DRAFT?", "It is the only job type. The payload carries a draft id. The worker loads the post and the active bullets, writes the ordered body, and stores the score."],
  ["What does tailorEnabled do?", "When the setting is false, the desk refuses a new draft and a TAILOR_DRAFT job fails. Reading stays open."],
  ["Can staff delete a user or edit roles?", "No. users.delete and roles.write are withheld from the staff role, and the save action rejects those keys if someone tries to grant them."],
  ["Is this a hiring screen?", "No. It does not collect applicants for an employer or rank people against each other."],
  ["Where is /500?", "There is no /500 route. A failed render uses the error boundary. A written explanation lives at /server-error."],
];

export default function FaqPage() {
  return (
    <div>
      <PageIntro kicker="FAQ" title="Short answers" lede="The same rules the desk enforces, in sentences." />
      <div className="grid gap-4">
        {items.map(([question, answer]) => (
          <article key={question} className={panelClass}>
            <h2 className="font-display text-2xl text-navy">{question}</h2>
            <p className="mt-2 leading-7">{answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
