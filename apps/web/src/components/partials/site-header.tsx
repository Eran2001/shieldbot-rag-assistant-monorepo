import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/shared/logo";

import { NAV_LINKS, PORTAL_URL } from "@/constant/site-data";
import { useMenu } from "@/hooks/use-menu";

/** The bar at the top of every page. Below 64rem the links fold into a menu. */
export const SiteHeader = () => {
  const menu = useMenu();

  return (
    <header className="site-header sticky top-0 z-20">
      <div className="page-width mx-auto py-0 px-6 box-border site-header-row flex items-center justify-between max-lg:flex-wrap">
        <Logo />
        <button type="button" className="menu-button hidden py-2 px-3.5 cursor-pointer max-lg:inline-flex" aria-expanded={menu.open} aria-controls="site-nav" onClick={menu.toggle}>
          {menu.open ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" className="site-nav hidden data-open:flex lg:flex items-center gap-7 max-lg:flex-col max-lg:items-stretch max-lg:gap-2 max-lg:pt-2 max-lg:pb-4 max-lg:px-0" data-open={menu.open ? "" : undefined} aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link key={link.label} to={link.to} className="site-nav-link" onClick={menu.close}>{link.label}</Link>
          ))}
          {PORTAL_URL && <a href={PORTAL_URL} className="button inline-flex items-center justify-center py-3 px-5 button-primary">Sign in</a>}
        </nav>
      </div>
    </header>
  );
};
