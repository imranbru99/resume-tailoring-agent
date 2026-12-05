import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import { SignOutForm } from "@/components/site-frame";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";

const links = [
  { href: "/desk", label: "Desk" },
  { href: "/bullets", label: "Bullets" },
  { href: "/posts", label: "Posts" },
  { href: "/overlap", label: "Overlap" },
  { href: "/tailor", label: "Tailor" },
  { href: "/drafts", label: "Drafts" },
  { href: "/notifications", label: "Notices" },
  { href: "/profile", label: "Profile" },
  { href: "/account", label: "Account" },
];

export function DeskFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div>
      <header className="border-b border-line bg-elev">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <Link href="/desk" className="font-display text-2xl text-navy">
              Fit Line
            </Link>
            <p className="text-sm text-muted">
              {user.name} · {user.role}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {user.role === "ADMIN" || user.role === "STAFF" ? (
              <Link className="text-sm font-semibold text-navy underline decoration-brass underline-offset-4" href="/admin">
                Admin
              </Link>
            ) : null}
            <ThemeToggle />
            <SignOutForm />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-6 pb-4">
          <NavLinks items={links} />
        </div>
      </header>
      <main id="main" className="mx-auto min-h-[60vh] max-w-6xl px-6 py-10">
        {children}
      </main>
    </div>
  );
}
