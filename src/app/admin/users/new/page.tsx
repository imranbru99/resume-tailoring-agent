import { UserForm } from "@/components/user-form";
import { Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function NewUserPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("users.write");
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="New user" title="Create an account" lede="The password is hashed with bcrypt. The role you can assign depends on your own role." />
      <Flash error={firstQuery(query.error)} />
      <UserForm actorRole={actor.role} />
    </div>
  );
}
