import Link from "next/link";
import { TailorForm } from "@/components/post-form";
import { linkClass } from "@/components/styles";
import { Flash, FrozenBanner, PageIntro, StatusPill, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { tailorEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminDraftsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("line.read.all");
  const query = await searchParams;
  const [drafts, posts, enabled] = await Promise.all([
    prisma.tailoredDraft.findMany({ include: { user: true, jobPost: true }, orderBy: { createdAt: "desc" } }),
    prisma.jobPost.findMany({ where: { active: true }, include: { user: true }, orderBy: { title: "asc" } }),
    tailorEnabled(),
  ]);
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Drafts" title="Tailored lines" lede="Score and ordered body are snapshots. Recompute from the draft page when bullets change." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <FrozenBanner on={enabled} />
      <p className="text-sm">
        <Link className={linkClass} href="/api/line/export">CSV of every draft</Link>
      </p>
      <Table headers={["When", "Person", "Post", "Score", "Status"]}>
        {drafts.map((draft) => (
          <tr key={draft.id}>
            <td>{formatWhen(draft.createdAt)}</td>
            <td>{draft.user.name}</td>
            <td><Link className={linkClass} href={`/admin/drafts/${draft.id}`}>{draft.jobPost.title}</Link></td>
            <td>{draft.score}%</td>
            <td><StatusPill status={draft.status} /></td>
          </tr>
        ))}
      </Table>
      {posts.length > 0 ? (
        <TailorForm
          scope="admin"
          posts={posts.map((post) => ({ id: post.id, title: post.title, company: post.company, owner: post.user.name }))}
        />
      ) : null}
    </div>
  );
}
