import { NextResponse } from "next/server";
import { csvEscape } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Forbidden", { status: 403 });
  const all = can(user, "export.line");
  const own = can(user, "line.read.own");
  if (!all && !own) return new NextResponse("Forbidden", { status: 403 });

  const drafts = await prisma.tailoredDraft.findMany({
    where: all ? undefined : { userId: user.id },
    include: { user: true, jobPost: true },
    orderBy: { createdAt: "asc" },
  });
  const header = ["person", "email", "postTitle", "postingCompany", "score", "foundCount", "phraseCount", "status", "createdAt"];
  const lines = [header.join(",")];
  for (const row of drafts) {
    lines.push(
      [
        csvEscape(row.user.name),
        csvEscape(row.user.email),
        csvEscape(row.jobPost.title),
        csvEscape(row.jobPost.company),
        csvEscape(row.score),
        csvEscape(row.foundCount),
        csvEscape(row.phraseCount),
        csvEscape(row.status),
        csvEscape(row.createdAt.toISOString()),
      ].join(","),
    );
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="fit-line-drafts.csv"',
    },
  });
}
