import type { ReactNode } from "react";

import { SiteFooter } from "@/components/partials/site-footer";
import { SiteHeader } from "@/components/partials/site-header";

/** Header, the page, footer. Every public page is drawn inside it. */
export const PageFrame = ({ children }: { children: ReactNode }) => (
  <>
    <SiteHeader />
    <main className="page-main">{children}</main>
    <SiteFooter />
  </>
);
