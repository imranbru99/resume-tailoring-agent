import { SettingsForm } from "@/components/content-forms";
import { Flash, PageIntro } from "@/components/ui";
import { getSetting } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [companyName, supportEmail, deskName, flag] = await Promise.all([
    getSetting("companyName", "Fit Line"),
    getSetting("supportEmail", "desk@fitline.test"),
    getSetting("deskName", "Quoin desk"),
    getSetting("tailorEnabled", "true"),
  ]);
  return (
    <div>
      <PageIntro kicker="Settings" title="Desk flags" lede="tailorEnabled is the switch for new drafts and for TAILOR_DRAFT. Turning it off does not delete stored lines." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <SettingsForm companyName={companyName} supportEmail={supportEmail} deskName={deskName} tailorEnabled={flag === "true"} />
    </div>
  );
}
