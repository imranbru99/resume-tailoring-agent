import type { Metadata } from "next";
import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata: Metadata = { title: "About" };
export const dynamic = "force-dynamic";

export default function AboutPage() {
  return (
    <div>
      <PageIntro
        kicker="About"
        title="A desk for the lines you already have"
        lede="Fit Line is not a hiring screen. It does not rank candidates for an employer. It helps one person see which of their own bullets already contain the phrases a posting asked for."
      />
      <Paragraphs
        text={`The person stores bullets. Each bullet names an employer, the title they held, and the sentence they wrote. They also store a job post: a title, the company that posted it, and required phrases, one per line.

Overlap is a count. A phrase is found when that exact text, ignoring letter case, sits inside a bullet. Found phrases divided by the phrase count, times 100, is the score. Fit Line rounds that figure to the nearest whole number so the screen, the notice, the job result, and the CSV agree.

The tailored draft reorders bullets so the ones that contain a required phrase come first. Bullets that contain none follow, in the order you stored them. The posting company is labeled as the posting. It is not written in as a place you worked.

Staff can keep the register, edit bullets, and run the queue. Staff cannot edit roles and cannot delete users. Those two permissions stay with an admin.

If you are looking for a tool that scores applicants against a requisition, this is the wrong desk.`}
      />
    </div>
  );
}
