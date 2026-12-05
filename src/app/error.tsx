"use client";

import { btnGhost } from "@/components/styles";
import { ErrorState } from "@/components/error-state";

export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorState title="The page did not finish" body="Something on this screen failed. Your book and orders are unchanged.">
      <button className={btnGhost} type="button" onClick={() => reset()}>
        Try again
      </button>
    </ErrorState>
  );
}
