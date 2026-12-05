import { BulletForm } from "@/components/bullet-form";
import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminNewBulletPage() {
  await requirePermission("line.write.all");
  const users = await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } });
  return (
    <div>
      <PageIntro kicker="New bullet" title="Add a line for a person" lede="You still type the employer. Fit Line will not supply one." />
      <BulletForm scope="admin" users={users} />
    </div>
  );
}
