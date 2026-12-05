import { DeleteRowForm, PlanForm, TestimonialForm } from "@/components/content-forms";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function ContentPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const [quotes, plans] = await Promise.all([
    prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div className="grid gap-10">
      <PageIntro kicker="Content" title="Quotes and prices" lede="These appear on the public site. They are not bullets and they do not change an overlap score." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <section className="grid gap-4">
        <h2 className="font-display text-3xl text-navy">Testimonials</h2>
        {quotes.map((quote) => (
          <article key={quote.id} className="border border-line bg-elev p-4">
            <p>{quote.quote}</p>
            <p className="mt-2 text-sm text-muted">{quote.name}, {quote.role} · {quote.published ? "Published" : "Hidden"}</p>
            <div className="mt-3"><DeleteRowForm id={quote.id} action="testimonial" label="Delete quote" /></div>
          </article>
        ))}
        <TestimonialForm />
      </section>
      <section className="grid gap-4">
        <h2 className="font-display text-3xl text-navy">Plans</h2>
        {plans.map((plan) => (
          <article key={plan.id} className="border border-line bg-elev p-4">
            <h3 className="font-semibold">{plan.name} · ${plan.price} / {plan.period}</h3>
            <p className="text-sm text-muted">{plan.description}</p>
            <div className="mt-3"><DeleteRowForm id={plan.id} action="plan" label="Delete plan" /></div>
          </article>
        ))}
        <PlanForm />
      </section>
    </div>
  );
}
