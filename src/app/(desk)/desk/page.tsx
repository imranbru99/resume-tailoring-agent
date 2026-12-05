import Link from "next/link";
import { linkClass, panelClass } from "@/components/styles";
import { Flash, FrozenBanner, PageIntro, ScoreMark } from "@/components/ui";
import { prisma } from "@/lib/db";
import { tailorEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DeskPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const [bullets, posts, drafts, unread, enabled] = await Promise.all([
    prisma.bullet.count({ where: { userId: user.id, active: true } }),
    prisma.jobPost.count({ where: { userId: user.id, active: true } }),
    prisma.tailoredDraft.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 3, include: { jobPost: true } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    tailorEnabled(),
  ]);
  const latest = drafts[0];
  return (
    <div className="grid gap-8">
      <PageIntro kicker={user.role} title={`${user.name.split(" ")[0]}’s line`} lede={user.headline || "Add the bullets you already wrote, then a job post with the phrases it requires."} />
      <Flash notice={firstQuery(query.notice)} />
      <FrozenBanner on={enabled} />
      <div className="grid gap-4 md:grid-cols-3">
        <article className={panelClass}>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">Active bullets</p>
          <p className="font-display text-4xl text-navy">{bullets}</p>
          <Link className={linkClass} href="/bullets">Open bullets</Link>
        </article>
        <article className={panelClass}>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">Active posts</p>
          <p className="font-display text-4xl text-navy">{posts}</p>
          <Link className={linkClass} href="/posts">Open posts</Link>
        </article>
        <article className={panelClass}>
          <p className="text-xs uppercase tracking-[0.14em] text-muted">Unread notices</p>
          <p className="font-display text-4xl text-navy">{unread}</p>
          <Link className={linkClass} href="/notifications">Open notices</Link>
        </article>
      </div>
      {latest ? (
        <div className="grid gap-4">
          <ScoreMark found={latest.foundCount} total={latest.phraseCount} score={latest.score} />
          <p className="text-sm">
            Latest draft for {latest.jobPost.title}.{" "}
            <Link className={linkClass} href={`/drafts/${latest.id}`}>
              Read the ordered body
            </Link>
          </p>
        </div>
      ) : (
        <p className="text-muted">No draft yet. The overlap page can show a live score before you run TAILOR_DRAFT.</p>
      )}
    </div>
  );
}
