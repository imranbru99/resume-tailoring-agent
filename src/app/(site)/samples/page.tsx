import type { Metadata } from "next";
import { panelClass } from "@/components/styles";
import { PageIntro, ScoreMark } from "@/components/ui";
import { numberedEmployers, tailorLine } from "@/lib/overlap";
import { SAMPLE_BULLETS, SAMPLE_PHRASES, SAMPLE_POST } from "@/lib/sample";

export const metadata: Metadata = { title: "Sample" };
export const dynamic = "force-dynamic";

export default function SamplesPage() {
  const line = tailorLine({
    postTitle: SAMPLE_POST.title,
    postingCompany: SAMPLE_POST.company,
    bullets: SAMPLE_BULLETS,
    phrases: SAMPLE_PHRASES,
  });
  const employers = numberedEmployers(line.body);
  return (
    <div className="grid gap-8">
      <PageIntro
        kicker="Sample"
        title={`${SAMPLE_POST.title} at ${SAMPLE_POST.company}`}
        lede="This is the same arithmetic seeded for Sable Quinn. The posting company is named in the header and does not appear as a numbered employer."
      />
      <ScoreMark found={line.foundCount} total={line.phraseCount} score={line.score} />
      <article className={panelClass}>
        <h2 className="font-display text-2xl text-navy">Employers in the numbered lines</h2>
        <p className="mt-2 text-sm text-muted">{employers.join(" · ")}</p>
        <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-6">{line.body}</pre>
      </article>
    </div>
  );
}
