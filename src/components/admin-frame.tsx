import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import { SignOutForm } from "@/components/site-frame";
import { ThemeToggle } from "@/components/theme-toggle";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

export function AdminFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const links = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/bullets", label: "Bullets" },
    { href: "/admin/posts", label: "Posts" },
    { href: "/admin/drafts", label: "Drafts" },
    { href: "/admin/jobs", label: "Jobs" },
    { href: "/admin/users", label: "Users" },
    ...(can(user, "roles.write") ? [{ href: "/admin/roles", label: "Roles" }] : []),
    { href: "/admin/notifications", label: "Notices" },
    { href: "/admin/messages", label: "Messages" },
    { href: "/admin/audit", label: "Audit" },
    { href: "/admin/journal", label: "Journal" },
    { href: "/admin/content", label: "Content" },
    { href: "/admin/media", label: "Media" },
    { href: "/admin/settings", label: "Settings" },
  ];

  return (
    <div>
      <header className="bg-navy text-on-navy">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <Link href="/admin" className="font-display text-2xl text-brass">
              Fit Line desk
            </Link>
            <p className="text-sm text-on-navy/80">
              {user.name} · {user.role}
              {user.role === "STAFF" ? " · cannot edit roles or delete users" : ""}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link className="text-sm font-semibold text-brass" href="/desk">
              My line
            </Link>
            <ThemeToggle tone="navy" />
            <SignOutForm />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-6 pb-4">
          <NavLinks items={links} tone="navy" />
        </div>
      </header>
      <main id="main" className="mx-auto min-h-[60vh] max-w-6xl px-6 py-10">
        {children}
      </main>
    </div>
  );
}
