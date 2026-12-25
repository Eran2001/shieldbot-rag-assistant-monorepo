import type { NavLink } from "@/types/content";

/** Name, text and links used on every page. Change them here once. */
export const SITE = {
  name: "ShieldBot",
  tagline: "Insurance answers you can check.",
  seoTitle: "ShieldBot | Insurance answers with their sources",
  seoDescription: "A RAG assistant that answers insurance questions from company documents, cites them, and hands hard cases to a person.",
  codeUrl: "https://github.com/Eran2001",
} as const;

/** Sign in goes to the portal. Without an address it goes nowhere, so the link is left out in production. */
export const PORTAL_URL = import.meta.env.VITE_PORTAL_URL || (import.meta.env.DEV ? "http://localhost:5174" : "");

export const NAV_LINKS: NavLink[] = [
  { to: "/#features", label: "Features" },
  { to: "/#how", label: "How it works" },
  { to: "/#results", label: "Results" },
  { to: "/about", label: "About" },
];

export const FOOTER_LINKS: NavLink[] = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
];
