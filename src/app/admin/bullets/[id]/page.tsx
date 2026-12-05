import { notFound } from "next/navigation";
import { BulletForm, DeleteBulletForm } from "@/components/bullet-form";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminBulletPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("line.read.all");
  const { id } = await params;
  const query = await searchParams;
  const bullet = await prisma.bullet.findUnique({ where: { id }, include: { user: true } });
  if (!bullet) notFound();
  return (
    <div>
      <PageIntro kicker={bullet.user.name} title={bullet.employer} lede={bullet.roleTitle} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <BulletForm
        scope="admin"
        bullet={{
          id: bullet.id,
          userId: bullet.userId,
          employer: bullet.employer,
          roleTitle: bullet.roleTitle,
          text: bullet.text,
          sortOrder: bullet.sortOrder,
          active: bullet.active,
        }}
      />
      <DeleteBulletForm id={bullet.id} scope="admin" />
    </div>
  );
}
