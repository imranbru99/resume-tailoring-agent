import Link from "next/link";
import { SubmitButton } from "@/components/submit-button";
import { linkClass } from "@/components/styles";
import { Empty, Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { markNoticesAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function NoticesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const notices = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <div>
      <PageIntro kicker="Notices" title="What the desk recorded" lede="A notice stays in the app. No email is sent." />
      <Flash notice={firstQuery(query.notice)} />
      {notices.some((notice) => !notice.read) ? (
        <form action={markNoticesAction} className="mb-4">
          <SubmitButton label="Mark all read" variant="ghost" />
        </form>
      ) : null}
      {notices.length === 0 ? (
        <Empty>No notices yet. A finished draft writes one when notify-on-draft is on.</Empty>
      ) : (
        <ul className="grid gap-3">
          {notices.map((notice) => (
            <li key={notice.id} className="border border-line bg-elev px-4 py-3">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">
                {formatWhen(notice.createdAt)} · {notice.read ? "Read" : "Unread"}
              </p>
              <h2 className="mt-1 font-display text-2xl text-navy">{notice.title}</h2>
              <p className="mt-1 text-sm leading-6">{notice.body}</p>
              {notice.draftId ? (
                <Link className={linkClass} href={`/drafts/${notice.draftId}`}>
                  Open draft
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
