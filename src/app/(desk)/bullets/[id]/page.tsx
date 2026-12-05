import { notFound } from "next/navigation";
import { BulletForm, DeleteBulletForm } from "@/components/bullet-form";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { can, requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function BulletDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const bullet = await prisma.bullet.findUnique({ where: { id } });
  if (!bullet) notFound();
  if (bullet.userId !== user.id && !can(user, "line.read.all")) notFound();
  const writable = bullet.userId === user.id || can(user, "line.write.all");
  return (
    <div>
      <PageIntro kicker="Bullet" title={bullet.employer} lede={bullet.roleTitle} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {writable ? (
        <>
          <BulletForm
            scope="desk"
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
          <DeleteBulletForm id={bullet.id} scope="desk" />
        </>
      ) : (
        <p>{bullet.text}</p>
      )}
    </div>
  );
}
