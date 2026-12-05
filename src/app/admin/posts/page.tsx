import Link from "next/link";
import { linkClass } from "@/components/styles";
import { Flash, PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { splitPhrases } from "@/lib/overlap";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminPostsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("line.read.all");
  const query = await searchParams;
  const posts = await prisma.jobPost.findMany({ include: { user: true }, orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Posts" title="Job posts" lede="Phrases are stored as text, one required phrase per line." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <div className="mb-4">
        <Link className="inline-flex min-h-11 items-center bg-navy px-4 text-sm font-semibold text-on-navy" href="/admin/posts/new">Add post</Link>
      </div>
      <Table headers={["Person", "Title", "Posting company", "Phrases", "Active"]}>
        {posts.map((post) => (
          <tr key={post.id}>
            <td>{post.user.name}</td>
            <td><Link className={linkClass} href={`/admin/posts/${post.id}`}>{post.title}</Link></td>
            <td>{post.company}</td>
            <td>{splitPhrases(post.phrases).length}</td>
            <td>{post.active ? "Yes" : "No"}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
