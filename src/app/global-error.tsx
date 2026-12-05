"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f3ecdf", color: "#1c1915", margin: 0 }}>
        <main style={{ maxWidth: 560, margin: "4rem auto", padding: "0 1rem" }}>
          <h1>Harbor & Rye hit a snag</h1>
          <p>The app could not render this page. Try again.</p>
          <button type="button" onClick={() => reset()} style={{ marginTop: 16, padding: "0.5rem 1rem" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
