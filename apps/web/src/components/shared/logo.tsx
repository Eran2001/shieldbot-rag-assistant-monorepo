import { Link } from "@tanstack/react-router";

import { SITE } from "@/constant/site-data";

/** The mark with the name beside it. On the website only, the name is written (the apps show the mark alone). */
export const Logo = () => (
  <Link to="/" className="logo inline-flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" className="logo-mark">
      <path d="M16 2 4 6v9c0 7 5 12.6 12 15 7-2.4 12-8 12-15V6z" fill="currentColor" />
      <path d="m10.5 16 4 4 7.5-8" fill="none" stroke="var(--brand-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span className="logo-name">{SITE.name}</span>
  </Link>
);
