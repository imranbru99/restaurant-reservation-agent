"use client";

import { btnGhost } from "@/components/styles";

export default function SegmentError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div>
      <h1 className="font-display text-4xl">This screen did not finish</h1>
      <p className="mt-2 text-muted">Try again. A failed page does not change a reservation or an order by itself.</p>
      <button className={`${btnGhost} mt-4`} type="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
