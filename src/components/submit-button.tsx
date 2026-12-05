"use client";

import { useFormStatus } from "react-dom";
import { btnBrass, btnDanger, btnGhost, btnPrimary } from "@/components/styles";

export function SubmitButton({
  label,
  pendingLabel = "Saving…",
  variant = "primary",
}: {
  label: string;
  pendingLabel?: string;
  variant?: "primary" | "ghost" | "danger" | "brass";
}) {
  const { pending } = useFormStatus();
  const className = variant === "danger" ? btnDanger : variant === "ghost" ? btnGhost : variant === "brass" ? btnBrass : btnPrimary;
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}
