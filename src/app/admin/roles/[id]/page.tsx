import { notFound } from "next/navigation";
import { RoleForm } from "@/components/role-form";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function RoleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("roles.write");
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } } },
  });
  if (!role) notFound();
  return (
    <div>
      <PageIntro kicker="Role" title={role.name} lede="Names stay fixed. You edit the description and the permission rows." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <RoleForm role={{ id: role.id, name: role.name, description: role.description }} granted={role.permissions.map((row) => row.permission.key)} />
    </div>
  );
}
