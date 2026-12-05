import type { Metadata } from "next";
import Link from "next/link";
import { linkClass } from "@/components/styles";
import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata: Metadata = { title: "If a page fails" };
export const dynamic = "force-dynamic";

export default function ServerErrorPage() {
  return (
    <div>
      <PageIntro
        kicker="Server error"
        title="There is no /500 page"
        lede="When a render throws, Fit Line shows the error boundary for that section and leaves your stored line alone."
      />
      <Paragraphs
        text={`This address explains the failure path. It is an ordinary page, not a thrown error. Use it when you want the written note without forcing a crash.

Try the action again. If the database file is missing, run the seed from the README and come back. Contact Imran Ahmed at me@imrandev.bd if the desk itself is at fault.`}
      />
      <p className="mt-6">
        <Link className={linkClass} href="/">
          Home
        </Link>
      </p>
    </div>
  );
}
