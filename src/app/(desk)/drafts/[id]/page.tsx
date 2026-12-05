import { notFound } from "next/navigation";
import { DraftView } from "@/components/draft-view";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { tailorEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { can, requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DraftDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const draft = await prisma.tailoredDraft.findUnique({ where: { id }, include: { jobPost: true, user: true } });
  if (!draft) notFound();
  if (draft.userId !== user.id && !can(user, "line.read.all")) notFound();
  const enabled = await tailorEnabled();
  return (
    <div>
      <PageIntro kicker="Draft" title={draft.jobPost.title} lede="Matching bullets are first. Employers come from stored bullets." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <DraftView
        scope="desk"
        tailorOn={enabled}
        draft={{
          id: draft.id,
          status: draft.status,
          score: draft.score,
          foundCount: draft.foundCount,
          phraseCount: draft.phraseCount,
          orderedBody: draft.orderedBody,
          matchedPhrases: draft.matchedPhrases,
          missedPhrases: draft.missedPhrases,
          postTitle: draft.jobPost.title,
          postingCompany: draft.jobPost.company,
          person: draft.user.name,
        }}
      />
    </div>
  );
}
