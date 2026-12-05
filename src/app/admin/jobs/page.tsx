import { SubmitButton } from "@/components/submit-button";
import { Flash, PageIntro, StatusPill, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { processJobsAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function JobsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { createdBy: true } });
  return (
    <div>
      <PageIntro kicker="Jobs" title="TAILOR_DRAFT queue" lede="The only job type reorders bullets and stores the overlap score. Run due jobs from here or with npm run jobs." />
      <Flash notice={firstQuery(query.notice)} processed={firstQuery(query.processed)} completed={firstQuery(query.completed)} failed={firstQuery(query.failed)} />
      <form action={processJobsAction} className="mb-6">
        <SubmitButton label="Run due jobs" pendingLabel="Running…" variant="brass" />
      </form>
      <Table headers={["When", "Type", "Status", "Result", "By"]}>
        {jobs.map((job) => (
          <tr key={job.id}>
            <td>{formatWhen(job.createdAt)}</td>
            <td>{job.type}</td>
            <td><StatusPill status={job.status} /></td>
            <td>{job.lastError || job.result || "—"}</td>
            <td>{job.createdBy?.name || "—"}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
