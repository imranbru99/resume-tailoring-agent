import { PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { actor: true } });
  return (
    <div>
      <PageIntro kicker="Audit" title="What changed" lede="Sign-in, bullet edits, role saves, and TAILOR_DRAFT results land here." />
      <Table headers={["When", "Actor", "Action", "Detail"]}>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>{formatWhen(row.createdAt)}</td>
            <td>{row.actor?.email || "—"}</td>
            <td>{row.action}</td>
            <td>{row.detail}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
