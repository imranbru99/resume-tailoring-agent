import type { Metadata } from "next";
import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };
export const dynamic = "force-dynamic";

export default function PrivacyPage() {
  return (
    <div>
      <PageIntro kicker="Privacy" title="What the desk stores" lede="Fit Line keeps an account, bullets, job posts, drafts, notices, an audit log, and contact messages in a SQLite file on the machine that runs it." />
      <Paragraphs
        text={`The session is an httpOnly cookie signed with jose. It lasts seven days. The password is stored as a bcrypt hash. Fit Line does not sell the file and does not send mail when you write the contact form.

Bullets contain employers and work you typed. Drafts copy those employers into an ordered body. Deleting a bullet does not erase a draft that was already written. Deleting a user removes their bullets, posts, drafts, and notices.

Staff can read the register. Staff cannot delete users. An admin can. The audit log records sign-in, edits, and TAILOR_DRAFT results.

Questions: Imran Ahmed, me@imrandev.bd.`}
      />
    </div>
  );
}
