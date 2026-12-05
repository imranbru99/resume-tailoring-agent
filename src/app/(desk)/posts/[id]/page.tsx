import { notFound } from "next/navigation";
import { DeletePostForm, PostForm } from "@/components/post-form";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { can, requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.jobPost.findUnique({ where: { id } });
  if (!post) notFound();
  if (post.userId !== user.id && !can(user, "line.read.all")) notFound();
  return (
    <div>
      <PageIntro kicker="Job post" title={post.title} lede={`Posting company: ${post.company}`} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <PostForm
        scope="desk"
        post={{ id: post.id, title: post.title, company: post.company, phrases: post.phrases, note: post.note, active: post.active }}
      />
      <DeletePostForm id={post.id} scope="desk" />
    </div>
  );
}
