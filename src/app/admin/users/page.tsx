import Link from "next/link";
import { linkClass } from "@/components/styles";
import { Flash, PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function UsersPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro kicker="Users" title="Accounts" lede="Staff can edit users except admin accounts. Only an admin sees a delete control, and only on someone else’s page." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <div className="mb-4">
        <Link className="inline-flex min-h-11 items-center bg-navy px-4 text-sm font-semibold text-on-navy" href="/admin/users/new">Add user</Link>
      </div>
      <Table headers={["Name", "Email", "Role", "Active"]}>
        {users.map((user) => (
          <tr key={user.id}>
            <td><Link className={linkClass} href={`/admin/users/${user.id}`}>{user.name}</Link></td>
            <td>{user.email}</td>
            <td>{user.role.name}</td>
            <td>{user.active ? "Yes" : "No"}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
