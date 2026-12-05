import { JournalForm } from "@/components/content-forms";
import { Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function NewJournalPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Journal" title="New note" lede="Write in plain paragraphs. Leave a blank line between them." />
      <Flash error={firstQuery(query.error)} />
      <JournalForm />
    </div>
  );
}
