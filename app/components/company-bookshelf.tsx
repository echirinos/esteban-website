"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { WorkExperience } from "../lib/portfolio-data";

type CompanyBookshelfProps = {
  companies: WorkExperience[];
};

const defaultBook = {
  spineBg: "#2a3140",
  spineBorder: "#455066",
  foilColor: "#cbd5e1",
  textColor: "#f8fafc",
  height: 204,
  width: 58,
  yearTag: "",
  chapterTitle: "",
};

function padTwo(value: number) {
  return String(value).padStart(2, "0");
}

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function CompanyBookshelf({ companies }: CompanyBookshelfProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"shelf" | "list">("shelf");
  const reduceMotion = useReducedMotion();

  const activeCompany = companies[selectedIndex] ?? companies[0];
  const activeBook = activeCompany.book ?? defaultBook;

  const selectPrevious = () => {
    setSelectedIndex((current) =>
      current === 0 ? companies.length - 1 : current - 1,
    );
  };

  const selectNext = () => {
    setSelectedIndex((current) =>
      current === companies.length - 1 ? 0 : current + 1,
    );
  };

  return (
    <div className="bookshelf-module">
      <div className="bookshelf-toolbar">
        <p className="bookshelf-hint">
          {viewMode === "shelf"
            ? "Pull a book off the shelf to read what I built there."
            : "Every company, role, and highlight in one scannable list."}
        </p>
        <div
          className="bookshelf-mode-toggle"
          role="group"
          aria-label="Work history view"
        >
          <button
            type="button"
            className={viewMode === "shelf" ? "is-active" : undefined}
            aria-pressed={viewMode === "shelf"}
            onClick={() => setViewMode("shelf")}
          >
            Shelf
          </button>
          <button
            type="button"
            className={viewMode === "list" ? "is-active" : undefined}
            aria-pressed={viewMode === "list"}
            onClick={() => setViewMode("list")}
          >
            List
          </button>
        </div>
      </div>

      {viewMode === "shelf" ? (
        <>
          <div className="shelf-stage" aria-label="Company bookshelf">
            <div className="shelf-row" role="tablist" aria-label="Companies">
              {companies.map((company, index) => {
                const book = company.book ?? defaultBook;
                const isSelected = index === selectedIndex;

                return (
                  <button
                    key={company.name}
                    type="button"
                    role="tab"
                    id={`book-tab-${index}`}
                    aria-selected={isSelected}
                    aria-controls="book-spread-panel"
                    className={`shelf-book ${isSelected ? "is-selected" : ""}`}
                    style={
                      {
                        "--book-bg": book.spineBg,
                        "--book-border": book.spineBorder,
                        "--book-foil": book.foilColor,
                        "--book-text": book.textColor,
                        "--book-h": `${book.height}px`,
                        "--book-w": `${book.width}px`,
                      } as React.CSSProperties
                    }
                    onClick={() => setSelectedIndex(index)}
                  >
                    {isSelected ? (
                      <span className="book-ribbon" aria-hidden="true" />
                    ) : null}
                    <span className="book-page-top" aria-hidden="true" />
                    <span className="book-spine-body">
                      <span className="book-foil-band" aria-hidden="true" />
                      <span className="book-logos">
                        <span className="book-logo-chip">
                          <Image
                            src={company.logo}
                            alt={`${company.name} logo`}
                            width={24}
                            height={24}
                            className="book-logo-img"
                          />
                        </span>
                      </span>
                      <span className="book-spine-title">
                        {book.chapterTitle || company.name}
                      </span>
                      <span className="book-spine-year">
                        {book.yearTag || company.period.slice(0, 4)}
                      </span>
                      <span className="book-foil-band" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="shelf-plank" aria-hidden="true">
              <div className="shelf-plank-top" />
              <div className="shelf-plank-front" />
            </div>
          </div>

          <div
            id="book-spread-panel"
            role="tabpanel"
            aria-labelledby={`book-tab-${selectedIndex}`}
            className="book-spread-shell"
            style={
              {
                "--spread-cover": activeBook.spineBg,
                "--spread-accent": activeBook.foilColor,
              } as React.CSSProperties
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={activeCompany.name}
                className="book-spread"
                initial={
                  reduceMotion ? false : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="book-page book-page-left">
                  <div className="book-folio">
                    <span>
                      Vol. {padTwo(selectedIndex + 1)} /{" "}
                      {padTwo(companies.length)}
                    </span>
                    <span>{activeCompany.period.replace(" - ", " – ")}</span>
                  </div>

                  <div className="book-brand-row">
                    <span className="book-spread-logo">
                      <Image
                        src={activeCompany.logo}
                        alt={`${activeCompany.name} logo`}
                        width={40}
                        height={40}
                      />
                    </span>
                    {activeCompany.secondaryLogo ? (
                      <>
                        <span className="book-brand-sep" aria-hidden="true">
                          ×
                        </span>
                        <span className="book-spread-logo">
                          <Image
                            src={activeCompany.secondaryLogo}
                            alt={`${activeCompany.secondaryName ?? "Stripe"} logo`}
                            width={40}
                            height={40}
                          />
                        </span>
                      </>
                    ) : null}
                  </div>

                  <h3 className="book-company-heading">
                    {activeCompany.name}
                    {activeCompany.secondaryName ? (
                      <span className="book-company-parent">
                        {" "}
                        ({activeCompany.secondaryName})
                      </span>
                    ) : null}
                  </h3>
                  <p className="book-role-title">{activeCompany.role}</p>
                  <p className="book-summary">{activeCompany.summary}</p>

                  <div className="book-left-footer">
                    <div className="book-tags">
                      {activeCompany.tags.map((tag) => (
                        <span key={tag} className="book-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a
                      href={activeCompany.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="book-external-link"
                    >
                      {getHostname(activeCompany.url)} ↗
                    </a>
                  </div>
                </div>

                <div className="book-page book-page-right">
                  <div className="book-folio">
                    <span>What I built &amp; shipped</span>
                    <span>
                      {selectedIndex + 1} of {companies.length}
                    </span>
                  </div>

                  <ul className="book-impact-list">
                    {activeCompany.impact.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <div className="book-pager">
                    <button
                      type="button"
                      className="book-pager-btn"
                      onClick={selectPrevious}
                      aria-label="Previous company"
                    >
                      ← Prev
                    </button>
                    <Link href="/work" className="book-pager-link">
                      Full work archive ↗
                    </Link>
                    <button
                      type="button"
                      className="book-pager-btn"
                      onClick={selectNext}
                      aria-label="Next company"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </>
      ) : (
        <div className="plain-career-list">
          {companies.map((company) => (
            <article key={company.name} className="plain-career-item">
              <div className="plain-career-head">
                <div className="plain-career-brand">
                  <span className="plain-career-logo">
                    <Image
                      src={company.logo}
                      alt={`${company.name} logo`}
                      width={28}
                      height={28}
                    />
                  </span>
                  {company.secondaryLogo ? (
                    <span className="plain-career-logo">
                      <Image
                        src={company.secondaryLogo}
                        alt={`${company.secondaryName ?? "Stripe"} logo`}
                        width={28}
                        height={28}
                      />
                    </span>
                  ) : null}
                  <div>
                    <h3>
                      <a
                        href={company.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {company.name}
                        {company.secondaryName
                          ? ` (${company.secondaryName})`
                          : ""}
                      </a>
                    </h3>
                    <p className="plain-career-role">{company.role}</p>
                  </div>
                </div>
                <span className="plain-career-period">
                  {company.period.replace(" - ", " – ")}
                </span>
              </div>
              <ul className="plain-career-impact">
                {company.impact.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
