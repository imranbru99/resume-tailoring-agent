"use client";

import { btnGhost } from "@/components/styles";

export function PrintButton() {
  return (
    <button type="button" className={`${btnGhost} no-print`} onClick={() => window.print()}>
      Print this draft
    </button>
  );
}
