import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  await requirePermission("messages.read");
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <PageIntro kicker="Messages" title="Contact form" lede="Each message was stored from the public form. No reply is sent automatically." />
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li key={row.id} className="border border-line bg-elev p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">{formatWhen(row.createdAt)} · {row.email}</p>
            <h2 className="mt-1 font-display text-2xl text-navy">{row.subject}</h2>
            <p className="text-sm text-muted">{row.name}</p>
            <p className="mt-2 whitespace-pre-wrap leading-7">{row.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
