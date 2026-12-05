"use client";

export default function SegmentError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div>
      <h1 className="font-display text-3xl text-navy">This public page stopped.</h1>
      <p className="mt-3 text-muted">Nothing was written to your bullets. Try again.</p>
      <button type="button" className="mt-4 bg-navy px-4 py-2 text-sm font-semibold text-on-navy" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
