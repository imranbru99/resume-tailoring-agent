import Link from "next/link";
import { PrintButton } from "@/components/print-button";
import { SubmitButton } from "@/components/submit-button";
import { linkClass, panelClass } from "@/components/styles";
import { ScoreMark, StatusPill } from "@/components/ui";
import { splitPhrases } from "@/lib/overlap";
import { requeueDraftAction } from "@/server/line-actions";

export function DraftView({
  scope,
  tailorOn,
  draft,
}: {
  scope: "desk" | "admin";
  tailorOn: boolean;
  draft: {
    id: string;
    status: string;
    score: number;
    foundCount: number;
    phraseCount: number;
    orderedBody: string;
    matchedPhrases: string;
    missedPhrases: string;
    postTitle: string;
    postingCompany: string;
    person: string;
  };
}) {
  const matched = splitPhrases(draft.matchedPhrases);
  const missed = splitPhrases(draft.missedPhrases);
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill status={draft.status} />
        <span className="text-sm text-muted">{draft.person}</span>
      </div>
      <ScoreMark found={draft.foundCount} total={draft.phraseCount} score={draft.score} />
      <div className="grid gap-4 md:grid-cols-2">
        <article className={panelClass}>
          <h2 className="font-display text-2xl text-navy">Found when this draft was written</h2>
          <p className="mt-2 text-sm">{matched.length ? matched.join(", ") : "None."}</p>
        </article>
        <article className={panelClass}>
          <h2 className="font-display text-2xl text-navy">Missing</h2>
          <p className="mt-2 text-sm">{missed.length ? missed.join(", ") : "None."}</p>
        </article>
      </div>
      <article className={panelClass}>
        <h2 className="font-display text-2xl text-navy">
          {draft.postTitle}
          <span className="text-base text-muted"> · posting company {draft.postingCompany}</span>
        </h2>
        <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-7">{draft.orderedBody}</pre>
      </article>
      <div className="no-print flex flex-wrap items-center gap-3">
        <PrintButton />
        <Link className={linkClass} href="/api/line/export">
          Download CSV
        </Link>
      </div>
      <form action={requeueDraftAction} className="no-print grid max-w-xl gap-3 border border-line p-4">
        <input type="hidden" name="id" value={draft.id} />
        <input type="hidden" name="scope" value={scope} />
        <p className="text-sm">
          Run TAILOR_DRAFT again from the active bullets stored now. {tailorOn ? "tailorEnabled is on." : "tailorEnabled is off, so this run will be refused."}
        </p>
        <SubmitButton label="Recompute this draft" pendingLabel="Tailoring…" variant="brass" />
      </form>
    </div>
  );
}
