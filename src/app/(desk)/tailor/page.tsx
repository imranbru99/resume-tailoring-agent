import { TailorForm } from "@/components/post-form";
import { Empty, Flash, FrozenBanner, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { tailorEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function TailorPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const [posts, enabled] = await Promise.all([
    prisma.jobPost.findMany({ where: { userId: user.id, active: true }, orderBy: { title: "asc" } }),
    tailorEnabled(),
  ]);
  return (
    <div>
      <PageIntro kicker="Tailor" title="Queue TAILOR_DRAFT" lede="The job reads active bullets, writes the ordered body, and stores the overlap score. It runs as soon as you submit." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <FrozenBanner on={enabled} />
      {posts.length === 0 ? (
        <Empty>Add an active job post before tailoring.</Empty>
      ) : (
        <div className="mt-6">
          <TailorForm scope="desk" posts={posts.map((post) => ({ id: post.id, title: post.title, company: post.company, owner: user.name }))} />
        </div>
      )}
    </div>
  );
}
