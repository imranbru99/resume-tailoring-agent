"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ items, tone = "ink" }: { items: { href: string; label: string }[]; tone?: "ink" | "navy" }) {
  const path = usePathname();
  return (
    <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Section">
      {items.map((item) => {
        const active = item.href === "/" ? path === "/" : path === item.href || path.startsWith(`${item.href}/`);
        const color = tone === "navy" ? (active ? "text-brass" : "text-on-navy") : active ? "text-brass" : "text-ink";
        return (
          <Link key={item.href} href={item.href} className={`font-semibold ${color}`} aria-current={active ? "page" : undefined}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
