import { flashError, flashNotice, jobSummary } from "@/lib/flash";
import { overlapSentence } from "@/lib/overlap";

export function Rule({ filled = true }: { filled?: boolean }) {
  return (
    <span
      aria-hidden
      className={filled ? "inline-block h-1 w-8 bg-brass" : "inline-block h-1 w-8 border border-brass"}
    />
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="mb-8 max-w-3xl">
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink">
        <Rule />
        {kicker}
      </p>
      <h1 className="mt-3 font-display text-4xl leading-tight text-navy">{title}</h1>
      {lede ? <p className="mt-3 leading-7 text-muted">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  error,
  notice,
  processed,
  completed,
  failed,
}: {
  error?: string;
  notice?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  const err = flashError(error);
  const note = flashNotice(notice);
  const jobs = jobSummary(processed, completed, failed);
  if (!err && !note && !jobs) return null;
  return (
    <div className="mb-6 grid gap-2">
      {err ? (
        <p role="alert" className="border-l-4 border-bad bg-soft px-4 py-3">
          {err}
        </p>
      ) : null}
      {note ? (
        <p role="status" className="border-l-4 border-brass bg-soft px-4 py-3">
          {note}
        </p>
      ) : null}
      {jobs ? (
        <p role="status" className="border-l-4 border-brass bg-soft px-4 py-3">
          {jobs}
        </p>
      ) : null}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {hint ? <span className="text-muted">{hint}</span> : null}
    </label>
  );
}

export function StatusPill({ status }: { status: string }) {
  const cls =
    status === "ready" || status === "completed"
      ? "bg-brass text-on-brass"
      : status === "failed"
        ? "bg-bad text-on-bad"
        : status === "queued" || status === "pending" || status === "processing"
          ? "bg-navy text-on-navy"
          : "border border-line text-muted";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${cls}`}>
      {status}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-line bg-elev px-4 py-6 text-muted">{children}</p>;
}

export function Paragraphs({ text }: { text: string }) {
  const parts = text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  return (
    <div className="grid max-w-3xl gap-4 leading-7">
      {parts.map((part) => (
        <p key={part.slice(0, 48)}>{part}</p>
      ))}
    </div>
  );
}

export function ScoreMark({
  found,
  total,
  score,
}: {
  found: number;
  total: number;
  score: number;
}) {
  const width = Math.max(0, Math.min(100, score));
  return (
    <div className="bg-navy px-5 py-5 text-on-navy">
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-brass">
        <span aria-hidden className="inline-block h-1 w-8 bg-brass" />
        Overlap
      </p>
      <p className="mt-2 font-display text-6xl leading-none text-brass">{score}%</p>
      <p className="mt-3 text-sm">{overlapSentence(found, total, score)}</p>
      <div className="mt-4 h-2 bg-white/15" aria-hidden>
        <div className="h-2 bg-brass" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export function FrozenBanner({ on }: { on: boolean }) {
  if (on) return null;
  return (
    <p className="border-l-4 border-brass bg-soft px-4 py-3" role="status">
      tailorEnabled is false. You can still read bullets, posts, and drafts already stored. New tailored drafts and TAILOR_DRAFT jobs are refused until the flag is turned on.
    </p>
  );
}

export function Table({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="ledger w-full text-left text-sm">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
