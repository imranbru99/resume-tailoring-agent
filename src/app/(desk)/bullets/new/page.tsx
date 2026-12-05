import { BulletForm } from "@/components/bullet-form";
import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function NewBulletPage() {
  const user = await requireUser();
  const count = await prisma.bullet.count({ where: { userId: user.id } });
  return (
    <div>
      <PageIntro kicker="New bullet" title="Name the employer" lede="Type the place you worked and the line you already use. The desk will not invent either." />
      <BulletForm scope="desk" defaultSort={count + 1} />
    </div>
  );
}
