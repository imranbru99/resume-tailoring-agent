import { notFound } from "next/navigation";
import { DeletePostForm, PostForm } from "@/components/post-form";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("line.read.all");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.jobPost.findUnique({ where: { id }, include: { user: true } });
  if (!post) notFound();
  return (
    <div>
      <PageIntro kicker={post.user.name} title={post.title} lede={post.company} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <PostForm scope="admin" post={{ id: post.id, title: post.title, company: post.company, phrases: post.phrases, note: post.note, active: post.active }} />
      <DeletePostForm id={post.id} scope="admin" />
    </div>
  );
}
