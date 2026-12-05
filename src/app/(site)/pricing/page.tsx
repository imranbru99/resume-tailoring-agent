import type { Metadata } from "next";
import { featureLines } from "@/lib/format";
import { prisma } from "@/lib/db";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = { title: "Pricing" };
export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Pricing"
        title="Published prices, no checkout"
        lede="These figures are for reading. Fit Line does not charge a card, and signing in on the Proof, Desk, or Studio plan does not hide a button."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? "border border-brass bg-navy p-5 text-on-navy" : "border border-line border-t-4 border-t-brass bg-elev p-5"}>
            <h2 className="font-display text-3xl">{plan.name}</h2>
            <p className="mt-2 font-display text-5xl text-brass">${plan.price}</p>
            <p className="text-sm">per {plan.period}</p>
            <p className="mt-3 leading-7">{plan.description}</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {featureLines(plan.features).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
