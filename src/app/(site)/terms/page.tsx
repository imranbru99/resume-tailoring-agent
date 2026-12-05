import type { Metadata } from "next";
import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata: Metadata = { title: "Terms" };
export const dynamic = "force-dynamic";

export default function TermsPage() {
  return (
    <div>
      <PageIntro kicker="Terms" title="You are responsible for the bullets" lede="Fit Line reorders lines you stored. It does not check that an employer is real, and it does not add one when a phrase is missing." />
      <Paragraphs
        text={`Use the desk for your own resume material or for a person whose account you are allowed to edit. Do not paste someone else’s private career history without a reason they would recognize.

The overlap score is a phrase count, not a promise that a reader will interview you. Plans listed on the pricing page are not a contract and are not charged here.

The app is provided as software you run. There is no uptime warranty. If tailorEnabled is turned off, new drafts stop and existing drafts remain readable.

Contact Imran Ahmed at me@imrandev.bd.`}
      />
    </div>
  );
}
