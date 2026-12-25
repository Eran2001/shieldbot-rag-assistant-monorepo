import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/shared/logo";

import { FOOTER_LINKS, SITE } from "@/constant/site-data";

export const SiteFooter = () => (
  <footer className="site-footer pt-12 pb-8 px-0">
    <div className="page-width mx-auto pt-0 px-6 box-border flex items-start justify-between gap-8 pb-8 max-lg:flex-col">
      <div className="site-footer-about grid gap-3">
        <Logo />
        <p className="muted m-0">{SITE.tagline}</p>
      </div>
      <nav aria-label="Footer" className="site-footer-links flex gap-6">
        {FOOTER_LINKS.map((link) => <Link key={link.label} to={link.to}>{link.label}</Link>)}
        <a href={SITE.codeUrl}>GitHub</a>
      </nav>
    </div>
    <p className="page-width mx-auto py-0 px-6 box-border footnote">A portfolio project. The insurer it answers for is fictional.</p>
  </footer>
);
