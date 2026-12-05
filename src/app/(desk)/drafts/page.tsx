import Link from "next/link";
import { linkClass } from "@/components/styles";
import { Empty, Flash, PageIntro, StatusPill, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DraftsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const drafts = await prisma.tailoredDraft.findMany({
    where: { userId: user.id },
    include: { jobPost: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageIntro kicker="Drafts" title="Ordered bodies" lede="Each draft keeps the score from the moment TAILOR_DRAFT ran. Editing a bullet later does not change it until you recompute." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <p className="mb-4 text-sm">
        <Link className={linkClass} href="/api/line/export">Download my drafts as CSV</Link>
      </p>
      {drafts.length === 0 ? (
        <Empty>No drafts yet. Tailor an active post when you are ready.</Empty>
      ) : (
        <Table headers={["When", "Post", "Score", "Status"]}>
          {drafts.map((draft) => (
            <tr key={draft.id}>
              <td>{formatWhen(draft.createdAt)}</td>
              <td>
                <Link className={linkClass} href={`/drafts/${draft.id}`}>{draft.jobPost.title}</Link>
              </td>
              <td>{draft.score}%</td>
              <td><StatusPill status={draft.status} /></td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
