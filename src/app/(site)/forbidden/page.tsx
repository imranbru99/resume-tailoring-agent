import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary } from "@/components/styles";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "Forbidden" };
export const dynamic = "force-dynamic";

export default function ForbiddenPage() {
  return (
    <div>
      <PageIntro
        kicker="403"
        title="This role cannot open that page"
        lede="Staff cannot edit roles or delete users. A user account stays on the desk and does not open the register."
      />
      <Link className={btnPrimary} href="/desk">
        Back to the desk
      </Link>
    </div>
  );
}
