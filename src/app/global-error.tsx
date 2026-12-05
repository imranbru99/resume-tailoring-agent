"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f4efe3", color: "#14233d", margin: 0 }}>
        <main style={{ maxWidth: 640, margin: "4rem auto", padding: "0 1.5rem" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#b8893a" }}>Line interrupted</p>
          <h1 style={{ fontSize: "2.4rem", lineHeight: 1.1 }}>Fit Line could not render this page.</h1>
          <p>Your stored bullets are unchanged. Try again, or open the server-error note once the app responds. There is no /500 route.</p>
          <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.6rem 1rem", background: "#0e1c36", color: "#f6f1e6", border: 0 }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
