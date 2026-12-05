import Link from "next/link";
import { linkClass } from "@/components/styles";
import { Empty, Flash, PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { splitPhrases } from "@/lib/overlap";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function PostsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const posts = await prisma.jobPost.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Posts" title="Job posts and their phrases" lede="The company on a post is who published the opening. It is not added to your resume." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <div className="mb-4">
        <Link className="inline-flex min-h-11 items-center border-l-4 border-brass bg-navy px-4 text-sm font-semibold text-on-navy" href="/posts/new">
          Add post
        </Link>
      </div>
      {posts.length === 0 ? (
        <Empty>No posts yet. Add one and put each required phrase on its own line.</Empty>
      ) : (
        <Table headers={["Title", "Posting company", "Phrases", "Active"]}>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>
                <Link className={linkClass} href={`/posts/${post.id}`}>{post.title}</Link>
              </td>
              <td>{post.company}</td>
              <td>{splitPhrases(post.phrases).length}</td>
              <td>{post.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
