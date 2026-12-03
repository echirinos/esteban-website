import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  MetricStrip,
  PageIntro,
  PageShell,
  SectionHeading,
  SurfaceCard,
  TagList,
} from "../components/portfolio-ui";
import { portfolioMetrics, roleFit, workExperiences } from "../lib/portfolio-data";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Applied AI, developer experience, technical product, platform, and customer-facing solutions work by Esteban Chirinos.",
};

const featuredWork = workExperiences.filter((item) => item.featured);
const supportingWork = workExperiences.filter((item) => !item.featured);

export default function WorkPage() {
  return (
    <PageShell>
      <SurfaceCard className="mb-8">
        <PageIntro
          code="Work history"
          title="Applied AI, DevEx, and product work."
          description="I’ve spent my career where technical products meet customers: developer platforms, API integrations, cloud architecture, discovery calls, product feedback loops, documentation, workshops, and demos that make complex systems easier to adopt."
          aside={
            <div className="rounded-[2px] border p-4 hairline bg-base-100">
              <p className="annotation text-base-content/65">Best aligned with</p>
              <TagList items={roleFit} className="mt-3 max-w-xs" />
            </div>
          }
        />
      </SurfaceCard>

      <section className="py-4">
        <MetricStrip items={portfolioMetrics} />
      </section>

      <section className="py-14">
        <SectionHeading
          title="Recent customer-facing work"
          description="The strongest fit is work where a platform, customer problem, product decision, and developer workflow all need to become clearer at the same time."
        />
        <div className="grid gap-5 lg:grid-cols-2">
          {featuredWork.map((company) => (
            <SurfaceCard key={company.name}>
              <div className="flex items-start gap-4">
                <div className="flex shrink-0 items-center gap-2">
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[2px] border p-3 hairline bg-white">
                    {company.monogram ? (
                      <span
                        aria-hidden="true"
                        className="font-display text-xl font-bold uppercase leading-none text-[#131c3b]"
                      >
                        {company.monogram}
                      </span>
                    ) : (
                      <Image
                        alt={`${company.name} logo`}
                        src={company.logo}
                        width={72}
                        height={72}
                        className="max-h-11 w-auto object-contain"
                      />
                    )}
                  </div>
                  {company.secondaryLogo ? (
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[2px] border p-3 hairline bg-white">
                      <Image
                        alt={`${company.secondaryName ?? "Stripe"} logo`}
                        src={company.secondaryLogo}
                        width={72}
                        height={72}
                        className="max-h-11 w-auto object-contain"
                      />
                    </div>
                  ) : null}
                </div>
                <div>
                  <h2 className="font-display text-3xl font-semibold uppercase leading-none tracking-[0.02em]">
                    {company.name}
                    {company.secondaryName ? ` · ${company.secondaryName}` : ""}
                  </h2>
                  <p className="mt-1 text-sm text-base-content/65">
                    {company.role} • {company.period}
                  </p>
                </div>
              </div>
              <p className="mt-5 leading-relaxed text-base-content/70">
                {company.summary}
              </p>
              <TagList items={company.tags} className="mt-5" />
              <div className="mt-5 space-y-3">
                {company.impact.map((item) => (
                  <div key={item} className="flex gap-3 text-sm text-base-content/70">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-primary" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <a
                  href={company.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="annotation text-primary underline decoration-transparent underline-offset-4 transition hover:decoration-current"
                >
                  Visit {company.name}
                </a>
              </div>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <section className="py-4">
        <SectionHeading
          title="Earlier foundations"
          description="Cloud, enterprise, and software engineering work that built the operating base for customer-facing platform and product roles."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {supportingWork.map((company) => (
            <SurfaceCard key={company.name} className="p-5">
              <div className="mb-4 grid h-14 w-14 place-items-center rounded-[2px] border p-3 hairline bg-white">
                {company.monogram ? (
                  <span
                    aria-hidden="true"
                    className="font-display text-lg font-bold uppercase leading-none text-[#131c3b]"
                  >
                    {company.monogram}
                  </span>
                ) : (
                  <Image
                    alt={`${company.name} logo`}
                    src={company.logo}
                    width={72}
                    height={72}
                    className="max-h-9 w-auto object-contain"
                  />
                )}
              </div>
              <h3 className="font-display text-2xl font-semibold uppercase leading-none tracking-[0.02em]">{company.name}</h3>
              <p className="mt-1 text-sm text-base-content/65">
                {company.role} • {company.period}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                {company.summary}
              </p>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <SurfaceCard className="mt-12">
        <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold uppercase leading-none tracking-[0.02em]">
              Want the recruiter scan?
            </h2>
            <p className="mt-3 max-w-2xl text-base-content/70">
              The modern portfolio condenses the same work into applied AI,
              DevEx, product, platform, education, and shipping signals, while
              the resume page keeps the role-fit summary short.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="draft-btn draft-btn-fill">
              Portfolio
            </Link>
            <Link href="/resume" className="draft-btn draft-btn-line">
              Resume
            </Link>
          </div>
        </div>
      </SurfaceCard>
    </PageShell>
  );
}
