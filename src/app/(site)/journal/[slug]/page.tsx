import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro, Paragraphs } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function JournalEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  return (
    <article>
      <PageIntro kicker={`${formatWhen(post.publishedAt)} · ${post.authorName}`} title={post.title} lede={post.excerpt} />
      <Paragraphs text={post.content} />
    </article>
  );
}
