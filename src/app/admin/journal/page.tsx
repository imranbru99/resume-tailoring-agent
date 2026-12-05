import Link from "next/link";
import { linkClass } from "@/components/styles";
import { Flash, PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminJournalPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Journal" title="Public notes" lede="Journal posts are not resume bullets. Unpublished notes stay off the public list." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <div className="mb-4">
        <Link className="inline-flex min-h-11 items-center bg-navy px-4 text-sm font-semibold text-on-navy" href="/admin/journal/new">New note</Link>
      </div>
      <Table headers={["Title", "Slug", "Published"]}>
        {posts.map((post) => (
          <tr key={post.id}>
            <td><Link className={linkClass} href={`/admin/journal/${post.id}`}>{post.title}</Link></td>
            <td>{post.slug}</td>
            <td>{post.published ? "Yes" : "No"}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
