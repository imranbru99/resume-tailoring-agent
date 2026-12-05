import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { btnPrimary, linkClass, panelClass } from "@/components/styles";
import { ScoreMark } from "@/components/ui";
import { featureLines } from "@/lib/format";
import { prisma } from "@/lib/db";
import { tailorLine } from "@/lib/overlap";
import { SAMPLE_BULLETS, SAMPLE_PHRASES, SAMPLE_POST } from "@/lib/sample";
import { publicBrand } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const line = tailorLine({
    postTitle: SAMPLE_POST.title,
    postingCompany: SAMPLE_POST.company,
    bullets: SAMPLE_BULLETS,
    phrases: SAMPLE_PHRASES,
  });
  const [brand, posts, plans, quotes] = await Promise.all([
    publicBrand(),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <div className="grid gap-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: brand.companyName,
          applicationCategory: "BusinessApplication",
          description: "Stores resume bullets and a job post, scores required phrases, and reorders matching bullets first without inventing employers.",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <section className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
        <Image src="/media/navy-mark.svg" alt="Fit Line mark: a navy field crossed by a brass rule." width={84} height={84} priority />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">Navy and brass</p>
          <h1 className="mt-2 font-display text-5xl leading-tight text-navy">Keep the lines you earned. Put the matching ones first.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
            {brand.companyName} is a desk for one person. You store resume bullets and a job post. Overlap is the required phrases found in those bullets, divided by the phrase count, times 100. The tailored draft reorders the bullets. It does not invent an employer.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className={btnPrimary} href="/register">
              Open a desk
            </Link>
            <Link className={btnPrimary} href="/method">
              Read the fraction
            </Link>
          </div>
        </div>
      </section>

      <ScoreMark found={line.foundCount} total={line.phraseCount} score={line.score} />

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Bullets you wrote", "Each line names the employer and the title you held. The desk refuses to leave the employer blank."],
          ["Phrases from the post", "Required phrases sit one per line on the job post. A phrase counts once when it appears in any active bullet."],
          ["Order, not fiction", "Matching bullets move ahead of the rest. Relative order inside each group stays as you stored it."],
        ].map(([title, body]) => (
          <article key={title} className={panelClass}>
            <h2 className="font-display text-2xl text-navy">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
          </article>
        ))}
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">Plans on the page</h2>
        <p className="mt-2 max-w-2xl text-muted">Prices are published so you can read them. There is no card checkout, and the desk does not lock features by plan.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className={plan.highlighted ? "border border-brass bg-navy p-5 text-on-navy" : panelClass}>
              <h3 className="font-display text-2xl">{plan.name}</h3>
              <p className="mt-2 font-display text-4xl text-brass">${plan.price}</p>
              <p className="text-sm">per {plan.period}</p>
              <p className="mt-3 text-sm leading-6">{plan.description}</p>
              <ul className="mt-3 grid gap-1 text-sm">
                {featureLines(plan.features).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {quotes.map((quote) => (
          <blockquote key={quote.id} className={panelClass}>
            <p className="leading-7">“{quote.quote}”</p>
            <footer className="mt-3 text-sm text-muted">
              {quote.name}, {quote.role}
            </footer>
          </blockquote>
        ))}
      </section>

      <section>
        <h2 className="font-display text-3xl text-navy">From the journal</h2>
        <ul className="mt-4 grid gap-3">
          {posts.map((post) => (
            <li key={post.id}>
              <Link className={linkClass} href={`/journal/${post.slug}`}>
                {post.title}
              </Link>
              <p className="mt-1 text-sm text-muted">{post.excerpt}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
