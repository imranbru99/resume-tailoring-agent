import { PostForm } from "@/components/post-form";
import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminNewPostPage() {
  await requirePermission("line.write.all");
  const users = await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } });
  return (
    <div>
      <PageIntro kicker="New post" title="Add a posting" lede="The company field is the organization that published the opening." />
      <PostForm scope="admin" users={users} />
    </div>
  );
}
