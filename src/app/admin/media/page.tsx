import Image from "next/image";
import { DeleteRowForm, MediaForm } from "@/components/content-forms";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function MediaPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Media" title="Path register" lede="Records point at files already in public/media. The form does not accept a binary upload." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <ul className="grid gap-4 md:grid-cols-3">
        {assets.map((asset) => (
          <li key={asset.id} className="border border-line bg-elev p-4">
            <Image src={asset.path} alt={asset.name} width={84} height={84} />
            <h2 className="mt-2 font-semibold">{asset.name}</h2>
            <p className="text-sm text-muted">{asset.path}</p>
            <p className="text-sm">{asset.note}</p>
            <div className="mt-3">
              <DeleteRowForm id={asset.id} action="media" label="Remove" />
            </div>
          </li>
        ))}
      </ul>
      <MediaForm />
    </div>
  );
}
