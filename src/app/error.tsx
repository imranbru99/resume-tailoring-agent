"use client";

export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">Line interrupted</p>
      <h1 className="mt-2 font-display text-4xl text-navy">This page stopped before it finished.</h1>
      <p className="mt-3 text-muted">Your bullets, posts, and drafts are unchanged. Try the render again.</p>
      <button type="button" className="mt-6 border-l-4 border-brass bg-navy px-4 py-2 text-sm font-semibold text-on-navy" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
