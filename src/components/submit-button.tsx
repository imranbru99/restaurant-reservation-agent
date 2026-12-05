"use client";

import { useFormStatus } from "react-dom";
import { btnDanger, btnGhost, btnPrimary } from "@/components/styles";

export function SubmitButton({
  label,
  pendingLabel = "Saving…",
  variant = "primary",
}: {
  label: string;
  pendingLabel?: string;
  variant?: "primary" | "ghost" | "danger";
}) {
  const { pending } = useFormStatus();
  const className = variant === "danger" ? btnDanger : variant === "ghost" ? btnGhost : btnPrimary;
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}
