"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./theme-toggle";

const navItems = [
  { href: "/", name: "Home" },
  { href: "/goggles", name: "Goggles" },
  { href: "/work", name: "Work" },
  { href: "/projects", name: "Projects" },
  { href: "/ai-lab", name: "Ask AI" },
  { href: "/resume", name: "Resume" },
  { href: "/contact", name: "Contact" },
];

function renderMenuItems(pathname: string) {
  return navItems.map(({ href, name }) => {
    const isExternal = href.startsWith("http");
    const isActive = !isExternal && pathname === href;
    const linkProps = isExternal
      ? { target: "_blank", rel: "noopener noreferrer" }
      : {};

    return (
      <li key={href}>
        <Link
          href={href}
          {...linkProps}
          aria-current={isActive ? "page" : undefined}
          className={`flex min-h-10 items-center rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            isActive
              ? "bg-base-content/5 text-base-content font-semibold"
              : "text-base-content/65 hover:text-base-content"
          }`}
        >
          {name}
        </Link>
      </li>
    );
  });
}

function ScrollProgress() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const springX = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.4,
  });

  return (
    <motion.span
      aria-hidden="true"
      className="absolute bottom-[-1px] left-0 right-0 h-[2px] origin-left bg-primary"
      style={{ scaleX: reduceMotion ? scrollYProgress : springX }}
    />
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Close when the route changes (link taps) so the panel never lingers.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative lg:hidden">
      <button
        type="button"
        className="btn btn-ghost h-11 min-h-11 w-11 rounded-[2px] px-2"
        aria-label="Open navigation"
        aria-expanded={open}
        aria-controls="mobile-nav-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M4 6h16M4 12h8m-8 6h16"
          />
        </svg>
      </button>
      {open ? (
        <nav aria-label="Primary navigation">
          <ul
            id="mobile-nav-menu"
            className="menu absolute left-0 top-full z-[50] mt-2 w-56 gap-0.5 rounded-[2px] border hairline bg-base-100 p-2"
          >
            {renderMenuItems(pathname)}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="site-header sticky top-0 z-40 border-b hairline backdrop-blur-md">
      <div className="mx-auto flex !min-h-[64px] w-full max-w-[1060px] items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-2">
          <MobileMenu pathname={pathname} />
          <Link href="/" className="m3-brand">
            Esteban Chirinos
          </Link>
        </div>

        <nav className="hidden lg:block" aria-label="Primary navigation">
          <ul className="flex items-center gap-1">
            {renderMenuItems(pathname)}
          </ul>
        </nav>

        <ThemeToggle />
      </div>
      <ScrollProgress />
    </header>
  );
}
