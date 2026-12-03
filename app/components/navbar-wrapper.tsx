"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "./nav";

export function NavbarWrapper() {
  const pathname = usePathname();
  const normalized = pathname?.replace(/\/$/, "") ?? "";
  if (normalized === "" || normalized === "/goggles") return null;
  return <Navbar />;
}
