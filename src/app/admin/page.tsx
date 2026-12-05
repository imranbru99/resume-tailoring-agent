import Link from "next/link";
import { linkClass, panelClass } from "@/components/styles";
import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { tailorEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const actor = await requireDesk();
  const [users, bullets, posts, drafts, pending, messages, unread] = await Promise.all([
    prisma.user.count(),
    prisma.bullet.count(),
    prisma.jobPost.count(),
    prisma.tailoredDraft.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    prisma.notification.count({ where: { read: false } }),
  ]);
  const enabled = await tailorEnabled();
  const cards = [
    ["People", users, "/admin/users"],
    ["Bullets", bullets, "/admin/bullets"],
    ["Posts", posts, "/admin/posts"],
    ["Drafts", drafts, "/admin/drafts"],
    ["Pending jobs", pending, "/admin/jobs"],
    ["Messages", messages, "/admin/messages"],
    ["Unread notices", unread, "/admin/notifications"],
  ];
  return (
    <div>
      <PageIntro
        kicker={actor.role}
        title="Register"
        lede={`tailorEnabled is ${enabled ? "on" : "off"}. Staff can edit lines and run TAILOR_DRAFT. Staff cannot edit roles or delete users.`}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(([label, value, href]) => (
          <article key={String(label)} className={panelClass}>
            <p className="text-xs uppercase tracking-[0.14em] text-muted">{label}</p>
            <p className="font-display text-4xl text-navy">{value}</p>
            <Link className={linkClass} href={String(href)}>Open</Link>
          </article>
        ))}
      </div>
      <p className="mt-6 text-sm">
        <Link className={linkClass} href="/api/line/export">Download the draft register (CSV)</Link>
        {can(actor, "roles.write") ? (
          <>
            {" · "}
            <Link className={linkClass} href="/admin/roles">Edit roles</Link>
          </>
        ) : (
          <span> · Role editing is hidden for this account.</span>
        )}
      </p>
    </div>
  );
}
