import type { Metadata } from "next";
import Link from "next/link";
import { linkClass, panelClass } from "@/components/styles";
import { PageIntro, ScoreMark } from "@/components/ui";
import { tailorLine } from "@/lib/overlap";
import { SAMPLE_BULLETS, SAMPLE_EXPECTATION, SAMPLE_PHRASES, SAMPLE_POST } from "@/lib/sample";

export const metadata: Metadata = { title: "Method" };
export const dynamic = "force-dynamic";

export default function MethodPage() {
  const line = tailorLine({
    postTitle: SAMPLE_POST.title,
    postingCompany: SAMPLE_POST.company,
    bullets: SAMPLE_BULLETS,
    phrases: SAMPLE_PHRASES,
  });
  return (
    <div className="grid gap-8">
      <PageIntro
        kicker="Method"
        title="Found phrases, divided by phrase count, times 100"
        lede="The Quarterly sample uses six required phrases and six stored bullets. Four phrases appear. round(4 / 6 × 100) is 67."
      />
      <ScoreMark found={line.foundCount} total={line.phraseCount} score={line.score} />
      <div className="grid gap-4 md:grid-cols-2">
        <article className={panelClass}>
          <h2 className="font-display text-2xl text-navy">What counts</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-6">
            {line.found.map((phrase) => (
              <li key={phrase}>Found: {phrase}</li>
            ))}
            {line.missed.map((phrase) => (
              <li key={phrase}>Missing: {phrase}</li>
            ))}
          </ul>
        </article>
        <article className={panelClass}>
          <h2 className="font-display text-2xl text-navy">What the draft does</h2>
          <ol className="mt-3 grid gap-2 text-sm leading-6">
            {line.ordered.map((bullet) => (
              <li key={bullet.id}>
                {bullet.sortOrder}. {bullet.employer} — {bullet.matched.length ? bullet.matched.join(", ") : "no required phrase"}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted">
            Stored order was {SAMPLE_BULLETS.map((bullet) => bullet.sortOrder).join(", ")}. Tailored order is {SAMPLE_EXPECTATION.order.join(", ")}. Eastline Transit stays Eastline Transit.
          </p>
        </article>
      </div>
      <p className="max-w-3xl leading-7">
        A phrase is a case-insensitive substring of a bullet. It counts once even if two bullets contain it. The note on a post is not searched. Inactive bullets are left out. If the post has no phrases, the score stays 0.{" "}
        <Link className={linkClass} href="/samples">
          See the full ordered body
        </Link>
        .
      </p>
    </div>
  );
}
