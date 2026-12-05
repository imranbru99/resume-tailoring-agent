import type { Metadata } from "next";
import { panelClass } from "@/components/styles";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "Phrases" };
export const dynamic = "force-dynamic";

const rows = [
  ["Copy the requirement", "Take a short requirement from the posting, such as production schedule. Do not paraphrase it into a skill you wish you had."],
  ["One line each", "Fit Line stores phrases as text, one phrase per line. Blank lines are ignored. A repeated line counts once."],
  ["Keep them specific", "Two to eighty characters. A one-letter phrase is rejected because it would match too much by accident."],
  ["Expect substring matches", "style guide matches a bullet that says house style guide. It also matches a longer word that happens to contain the same letters. Short phrases need care."],
  ["Leave gaps visible", "If reader letters is not in any bullet, the score drops and the draft says so. The desk will not write the letter."],
];

export default function PhrasesPage() {
  return (
    <div>
      <PageIntro
        kicker="Phrases"
        title="Pull required phrases from the posting"
        lede="The overlap is only as honest as the phrase list. Write the words the posting used, not a private vocabulary."
      />
      <div className="grid gap-4">
        {rows.map(([title, body]) => (
          <article key={title} className={panelClass}>
            <h2 className="font-display text-2xl text-navy">{title}</h2>
            <p className="mt-2 leading-7 text-muted">{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
