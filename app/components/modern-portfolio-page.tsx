import Image from "next/image";
import Link from "next/link";
import { FaLinkedin } from "react-icons/fa";
import { CompanyBookshelf } from "./company-bookshelf";
import { ThemeToggle } from "./theme-toggle";
import {
  certificationHighlights,
  educationCredentials,
  projectEntries,
  workExperiences,
} from "../lib/portfolio-data";

const otherBuilds = [
  {
    name: "Coinbase Onramp Demo App",
    meta: "2,000+ monthly users",
    description:
      "Reference app for fiat-to-crypto conversion flows used by developers integrating Coinbase Developer Platform.",
    href: "https://onramp-demo-application.vercel.app/",
  },
  {
    name: "Coinbase Onramp Asset Checker",
    meta: "Developer tool",
    description:
      "Country and state eligibility checker built to remove integration guesswork for partner teams.",
    href: "https://onramp-asset-availability.vercel.app/",
  },
  {
    name: "Creator Tip App & CDP Workshops",
    meta: "Next.js · OnchainKit",
    description:
      "Decentralized creator tipping app on Base, NFT deployment reference docs, and live technical developer tutorials.",
    href: "https://creator-tip-onchainkit.vercel.app/",
  },
  {
    name: "South Florida Pickleball Community League",
    meta: "Community",
    description:
      "Local league operations, DUPR rating integration, and event coordination for South Florida players.",
    href: "/projects",
  },
];

const operatedBusinesses = [
  {
    name: "Klear Sky Roofing",
    logo: "/images/KlearSky_pic.png",
    role: "Licensed Florida Roofing Company",
    description:
      "A Florida roofing company I run alongside my software work — pairing real-world local business operations with modern systems.",
    href: "https://klearskyroofing.com",
    domain: "klearskyroofing.com",
  },
  {
    name: "QuikBuild Innovations",
    logo: "/images/quikbuild_logo.png",
    role: "Construction Automation & GTM",
    description:
      "Automation and software systems built for construction companies modernizing GTM, sales velocity, and internal operations.",
    href: "https://www.quikbuildinnovations.com/",
    domain: "quikbuildinnovations.com",
  },
];

export function ModernPortfolioPage() {
  return (
    <div className="m3-page">
      {/* Material 3 Top App Bar */}
      <nav className="m3-appbar" aria-label="Primary navigation">
        <div className="m3-appbar-inner">
          <Link href="/" className="m3-brand">
            Esteban Chirinos
          </Link>

          <div className="m3-nav-links">
            <a href="#career">Work</a>
            <a href="#pickleball">Pickleball</a>
            <a href="#projects">Projects</a>
            <Link href="/ai-lab">Ask AI</Link>
            <Link href="/goggles">Goggles</Link>
            <Link href="/resume">Resume</Link>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Sculpted M3 Expressive Hero */}
      <header className="m3-hero">
        <div className="m3-hero-card">
          <div className="m3-chip-row" aria-label="Current affiliation">
            <span className="m3-assist-chip">
              <Image
                src="/images/stripe.svg"
                alt="Stripe logo"
                width={18}
                height={18}
              />
              Stripe
            </span>
          </div>

          <h1>
            I build AI tools at Stripe and ship software in pickleball.
          </h1>

          <p className="m3-hero-body">
            I’m Esteban Chirinos, based in Miami. I’m a Solutions Architect at{" "}
            <strong>Stripe</strong> building AI tools and architecture that help
            large enterprises automate payments, and Founding Solutions Engineer
            at <strong>Privy</strong>. Before that I was at{" "}
            <strong>Coinbase</strong> (where internal AI tools I built cut
            support escalations by 30% and partner integrations supported $30M
            in revenue), TRM Labs, OpenSea, Google, and Microsoft. Outside of
            tech, I built <strong>True Rank</strong> and sold it to{" "}
            <strong>CourtReserve</strong>, shipped <strong>CourtYap</strong> and{" "}
            <strong>CourtLink</strong>, and run{" "}
            <strong>Klear Sky Roofing</strong> and{" "}
            <strong>QuikBuild Innovations</strong>.
          </p>

          <div className="m3-hero-actions">
            <a
              href="https://www.linkedin.com/in/esteban-chirinos/"
              target="_blank"
              rel="noopener noreferrer"
              className="m3-btn m3-btn-filled"
            >
              <FaLinkedin className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              Connect on LinkedIn
            </a>
            <Link href="/resume" className="m3-btn m3-btn-tonal">
              Read résumé
            </Link>
            <a href="#career" className="m3-btn m3-btn-text">
              Explore companies ↓
            </a>
          </div>
        </div>

        <div className="m3-hero-photo">
          <Image
            src="/images/esteban-avatar.jpg"
            alt="Esteban Chirinos"
            fill
            sizes="(max-width: 900px) 100vw, 420px"
            priority
          />
        </div>
      </header>

      {/* Section 1: Interactive 9-Company Bookshelf inside an M3 tonal surface */}
      <section
        id="career"
        className="m3-section"
        aria-labelledby="career-heading"
      >
        <div className="m3-surface-stage">
          <div className="m3-section-header">
            <div>
              <h2 id="career-heading">Where I’ve worked</h2>
              <p>
                Nine companies across payments, developer platforms, and cloud.
              </p>
            </div>
            <Link href="/work" className="m3-btn m3-btn-text">
              Full work archive →
            </Link>
          </div>

          <CompanyBookshelf companies={workExperiences} />
        </div>
      </section>

      {/* Section 2: Pickleball — Material 3 Tonal Color Blocking */}
      <section
        id="pickleball"
        className="m3-section"
        aria-labelledby="pickleball-heading"
      >
        <div className="m3-section-header">
          <div>
            <h2 id="pickleball-heading">Built in pickleball</h2>
            <p>
              There are still plenty of gaps across ratings, live court status,
              player matching, and gear operations. I built and exited one
              product here and keep shipping new ones.
            </p>
          </div>
        </div>

        <div className="m3-pickleball-grid">
          <a
            href="https://www.truerankpickleball.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="m3-exit-surface"
          >
            <div className="m3-exit-head">
              <span className="m3-exit-avatar">
                <Image
                  src="/images/TrueRankLogo.png"
                  alt="True Rank Pickleball logo"
                  width={44}
                  height={44}
                />
              </span>
              <span className="m3-tonal-badge">Sold to CourtReserve</span>
            </div>
            <h3>True Rank Pickleball</h3>
            <p>
              Built a pickleball rating platform from scratch — ranking
              algorithms, player profiles, and club operator workflows — and
              sold it to <strong>CourtReserve</strong>.
            </p>
            <span className="m3-surface-cta">truerankpickleball.com →</span>
          </a>

          <div className="m3-pickleball-stack">
            <a
              href="https://courtyap.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="m3-tonal-tile"
            >
              <span className="m3-tile-meta">iOS &amp; Android</span>
              <h3>CourtYap</h3>
              <p>
                Live local pickleball feed where players already at the park
                post updates so you know if it’s worth driving over.
              </p>
              <span className="m3-surface-cta">courtyap.com →</span>
            </a>

            <a
              href="https://courtlink.fun/"
              target="_blank"
              rel="noopener noreferrer"
              className="m3-tonal-tile"
            >
              <span className="m3-tile-meta">Mobile &amp; Web</span>
              <h3>CourtLink</h3>
              <p>
                Cross-platform player matching app helping pickleball players
                find compatible games, partners, and open play.
              </p>
              <span className="m3-surface-cta">courtlink.fun →</span>
            </a>
          </div>
        </div>
      </section>

      {/* Section 3: Businesses & Developer Tools */}
      <section
        id="projects"
        className="m3-section"
        aria-labelledby="projects-heading"
      >
        <div className="m3-section-header">
          <div>
            <h2 id="projects-heading">Developer tools &amp; businesses</h2>
            <p>
              Real-world businesses I run in Florida alongside developer tools,
              reference apps, and technical workshops.
            </p>
          </div>
          <Link href="/projects" className="m3-btn m3-btn-text">
            All {projectEntries.length} projects →
          </Link>
        </div>

        <div className="m3-biz-grid">
          {operatedBusinesses.map((biz) => (
            <a
              key={biz.name}
              href={biz.href}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-tonal-tile"
            >
              <div className="m3-biz-head">
                <span className="m3-biz-avatar">
                  <Image
                    src={biz.logo}
                    alt={`${biz.name} logo`}
                    width={40}
                    height={40}
                  />
                </span>
                <span className="m3-tile-meta !mb-0">{biz.role}</span>
              </div>
              <h3>{biz.name}</h3>
              <p>{biz.description}</p>
              <span className="m3-surface-cta">{biz.domain} →</span>
            </a>
          ))}
        </div>

        <div className="m3-list-surface">
          {otherBuilds.map((item) => {
            const isExternal = item.href.startsWith("http");
            return isExternal ? (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="m3-list-row"
              >
                <div className="m3-list-main">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
                <span className="m3-list-meta">{item.meta}</span>
              </a>
            ) : (
              <Link key={item.name} href={item.href} className="m3-list-row">
                <div className="m3-list-main">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
                <span className="m3-list-meta">{item.meta}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section 4: Education + Interactive Extras (Ask AI & 3D Goggles) */}
      <section className="m3-section" aria-label="Background and interactive modes">
        <div className="m3-dual-panels">
          <div className="m3-tonal-panel">
            <h2>Background &amp; credentials</h2>
            <div className="m3-edu-stack">
              {educationCredentials.map((item) => (
                <div key={item.school} className="m3-edu-row">
                  <strong>{item.school}</strong>
                  <span>{item.credential}</span>
                  <p>{item.emphasis}</p>
                </div>
              ))}
            </div>
            <div className="m3-chip-wrap">
              {certificationHighlights.map((cert) => (
                <span key={cert} className="m3-filter-chip">
                  {cert}
                </span>
              ))}
            </div>
          </div>

          <div className="m3-primary-panel">
            <h2>Try the interactive versions</h2>
            <p>
              Want to ask a direct question about my background or explore my
              work in 3D? Both live right here on the site.
            </p>
            <div className="m3-interactive-list">
              <Link href="/ai-lab" className="m3-interactive-item">
                <div>
                  <strong>Ask Esteban AI</strong>
                  <span>
                    Ask about Stripe, Coinbase metrics, True Rank, or role fit
                    with source citations.
                  </span>
                </div>
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/goggles" className="m3-interactive-item">
                <div>
                  <strong>3D Goggles</strong>
                  <span>
                    Put on the virtual headset, wander ten worlds, and open my
                    desk.
                  </span>
                </div>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Human M3 Footer */}
      <footer className="m3-footer">
        <div className="m3-footer-surface">
          <div className="m3-footer-top">
            <div>
              <h2>Say hello</h2>
              <p>
                Always happy to grab coffee in South Florida or jump on a quick
                call about AI, payments, or pickleball.
              </p>
            </div>
            <div className="m3-footer-actions">
              <a
                href="https://www.linkedin.com/in/esteban-chirinos/"
                target="_blank"
                rel="noopener noreferrer"
                className="m3-btn m3-btn-filled"
              >
                <FaLinkedin className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                Connect on LinkedIn
              </a>
              <Link href="/contact" className="m3-btn m3-btn-tonal">
                Contact
              </Link>
            </div>
          </div>

          <div className="m3-footer-bottom">
            <span>© {new Date().getFullYear()} Esteban Chirinos · Miami, FL</span>
            <nav className="m3-footer-links" aria-label="Footer links">
              <a
                href="https://github.com/echirinos"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
              <a
                href="https://world.hey.com/echi/"
                target="_blank"
                rel="noopener noreferrer"
              >
                HEY World
              </a>
              <a
                href="https://x.com/estebano_c"
                target="_blank"
                rel="noopener noreferrer"
              >
                X
              </a>
              <Link href="/work">Work</Link>
              <Link href="/projects">Projects</Link>
              <Link href="/resume">Resume</Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
