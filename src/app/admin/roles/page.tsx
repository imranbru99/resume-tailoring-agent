import Link from "next/link";
import { linkClass } from "@/components/styles";
import { PageIntro, Table } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function RolesPage() {
  await requirePermission("roles.write");
  const roles = await prisma.role.findMany({ include: { permissions: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro kicker="Roles" title="Who can do what" lede="Staff never reach this page. users.delete and roles.write cannot be saved onto the staff role." />
      <Table headers={["Role", "Permissions", "Description"]}>
        {roles.map((role) => (
          <tr key={role.id}>
            <td><Link className={linkClass} href={`/admin/roles/${role.id}`}>{role.name}</Link></td>
            <td>{role.permissions.length}</td>
            <td>{role.description}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
