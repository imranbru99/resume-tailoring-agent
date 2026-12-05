import Link from "next/link";
import { linkClass } from "@/components/styles";
import { Empty, Flash, PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { clip } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function BulletsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const q = (firstQuery(query.q) || "").trim().toLowerCase();
  const bullets = await prisma.bullet.findMany({ where: { userId: user.id }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  const rows = q ? bullets.filter((bullet) => `${bullet.employer} ${bullet.roleTitle} ${bullet.text}`.toLowerCase().includes(q)) : bullets;
  return (
    <div>
      <PageIntro kicker="Bullets" title="Lines you already wrote" lede="Each row names an employer. Inactive rows stay on file and stay out of the next draft." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form className="flex gap-2">
          <input className="min-h-11 border border-line bg-paper px-3" name="q" defaultValue={q} placeholder="Search employer or text" aria-label="Search bullets" />
          <button className="min-h-11 bg-navy px-3 text-sm font-semibold text-on-navy" type="submit">Search</button>
        </form>
        <Link className="inline-flex min-h-11 items-center border-l-4 border-brass bg-navy px-4 text-sm font-semibold text-on-navy" href="/bullets/new">
          Add bullet
        </Link>
      </div>
      {rows.length === 0 ? (
        <Empty>No bullets match. Add one with the employer you worked for.</Empty>
      ) : (
        <Table headers={["Order", "Employer", "Title", "Bullet", "Active"]}>
          {rows.map((bullet) => (
            <tr key={bullet.id}>
              <td>{bullet.sortOrder}</td>
              <td>
                <Link className={linkClass} href={`/bullets/${bullet.id}`}>{bullet.employer}</Link>
              </td>
              <td>{bullet.roleTitle}</td>
              <td>{clip(bullet.text, 110)}</td>
              <td>{bullet.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}
