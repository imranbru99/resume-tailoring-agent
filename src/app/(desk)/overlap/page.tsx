import Link from "next/link";
import { linkClass, panelClass } from "@/components/styles";
import { Empty, PageIntro, ScoreMark } from "@/components/ui";
import { prisma } from "@/lib/db";
import { splitPhrases, tailorLine } from "@/lib/overlap";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function OverlapPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const [posts, bullets] = await Promise.all([
    prisma.jobPost.findMany({ where: { userId: user.id, active: true }, orderBy: { title: "asc" } }),
    prisma.bullet.findMany({ where: { userId: user.id, active: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
  ]);
  const selected = posts.find((post) => post.id === firstQuery(query.post)) ?? posts[0];
  const line = selected
    ? tailorLine({
        postTitle: selected.title,
        postingCompany: selected.company,
        phrases: splitPhrases(selected.phrases),
        bullets: bullets.map((bullet) => ({
          id: bullet.id,
          employer: bullet.employer,
          roleTitle: bullet.roleTitle,
          text: bullet.text,
          sortOrder: bullet.sortOrder,
        })),
      })
    : null;

  return (
    <div className="grid gap-6">
      <PageIntro
        kicker="Overlap"
        title="Live score from the bullets stored now"
        lede="This page does not write a draft. TAILOR_DRAFT stores a snapshot. If you edit a bullet, this number can move while an older draft stays put."
      />
      {posts.length === 0 || !line || !selected ? (
        <Empty>Add an active post to see the fraction.</Empty>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 text-sm">
            {posts.map((post) => (
              <Link key={post.id} className={post.id === selected.id ? "bg-navy px-3 py-2 text-on-navy" : linkClass} href={`/overlap?post=${post.id}`}>
                {post.title}
              </Link>
            ))}
          </div>
          <ScoreMark found={line.foundCount} total={line.phraseCount} score={line.score} />
          <div className="grid gap-4 md:grid-cols-2">
            <article className={panelClass}>
              <h2 className="font-display text-2xl text-navy">Phrases</h2>
              <ul className="mt-3 grid gap-1 text-sm">
                {line.found.map((phrase) => (
                  <li key={phrase}>Found: {phrase}</li>
                ))}
                {line.missed.map((phrase) => (
                  <li key={phrase}>Missing: {phrase}</li>
                ))}
              </ul>
            </article>
            <article className={panelClass}>
              <h2 className="font-display text-2xl text-navy">Order if you tailored now</h2>
              <ol className="mt-3 grid gap-2 text-sm">
                {line.ordered.map((bullet, index) => (
                  <li key={bullet.id}>
                    {index + 1}. {bullet.employer} — {bullet.roleTitle}
                  </li>
                ))}
              </ol>
            </article>
          </div>
          <p className="text-sm">
            <Link className={linkClass} href="/tailor">Run TAILOR_DRAFT to store this order</Link>
          </p>
        </>
      )}
    </div>
  );
}
