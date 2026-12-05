import { notFound } from "next/navigation";
import { DraftView } from "@/components/draft-view";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { tailorEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminDraftPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("line.read.all");
  const { id } = await params;
  const query = await searchParams;
  const draft = await prisma.tailoredDraft.findUnique({ where: { id }, include: { jobPost: true, user: true } });
  if (!draft) notFound();
  const enabled = await tailorEnabled();
  return (
    <div>
      <PageIntro kicker={draft.user.name} title={draft.jobPost.title} lede="The body lists only employers copied from bullets." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <DraftView
        scope="admin"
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
