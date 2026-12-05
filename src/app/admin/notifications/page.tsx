import { PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { user: true } });
  return (
    <div>
      <PageIntro kicker="Notices" title="Notices across accounts" lede="These stay in the app. Nothing is mailed." />
      <Table headers={["When", "Person", "Title", "Read"]}>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>{formatWhen(row.createdAt)}</td>
            <td>{row.user.email}</td>
            <td>{row.title}</td>
            <td>{row.read ? "Yes" : "No"}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
