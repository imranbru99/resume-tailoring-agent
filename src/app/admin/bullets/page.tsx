import Link from "next/link";
import { linkClass } from "@/components/styles";
import { Flash, PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { clip } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminBulletsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("line.read.all");
  const query = await searchParams;
  const bullets = await prisma.bullet.findMany({ include: { user: true }, orderBy: [{ user: { name: "asc" } }, { sortOrder: "asc" }] });
  return (
    <div>
      <PageIntro kicker="Bullets" title="Every stored line" lede="Employers are whatever the person typed. The register does not generate a workplace." />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <div className="mb-4">
        <Link className="inline-flex min-h-11 items-center bg-navy px-4 text-sm font-semibold text-on-navy" href="/admin/bullets/new">Add bullet</Link>
      </div>
      <Table headers={["Person", "Employer", "Title", "Bullet", "Active"]}>
        {bullets.map((bullet) => (
          <tr key={bullet.id}>
            <td>{bullet.user.name}</td>
            <td><Link className={linkClass} href={`/admin/bullets/${bullet.id}`}>{bullet.employer}</Link></td>
            <td>{bullet.roleTitle}</td>
            <td>{clip(bullet.text)}</td>
            <td>{bullet.active ? "Yes" : "No"}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
