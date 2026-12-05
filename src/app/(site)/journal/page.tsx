import type { Metadata } from "next";
import Link from "next/link";
import { linkClass } from "@/components/styles";
import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const metadata: Metadata = { title: "Journal" };
export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div>
      <PageIntro
        kicker="Journal"
        title="Notes on lines and phrases"
        lede="The journal is public writing. It is not a resume bullet and it is not searched when a draft is tailored."
      />
      <ul className="grid gap-6">
        {posts.map((post) => (
          <li key={post.id} className="border-t border-line pt-4">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">{formatWhen(post.publishedAt)} · {post.authorName}</p>
            <h2 className="mt-2 font-display text-3xl text-navy">
              <Link className={linkClass} href={`/journal/${post.slug}`}>
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 max-w-3xl leading-7 text-muted">{post.excerpt}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
