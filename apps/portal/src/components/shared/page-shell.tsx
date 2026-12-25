import { useContext, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { LinkButton } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";
import { Breadcrumbs, type Crumb } from "@/components/partials/breadcrumbs";

import { useSampleLoading } from "@/hooks/use-sample-loading";
import { CrumbSlotContext } from "@/lib/crumb-slot";
import { PageLoadingContext } from "@/lib/page-loading";

interface PageShellProps {
  crumbs: Crumb[];
  /** Names the page's records. The first time they load, the page shows as its own placeholder. */
  loadingKey: string;
  children: ReactNode;
}

/* The placeholder is the real page: the same parts in the same places, with only the values
   shimmering. So nothing moves when they arrive. */
export const PageShell = ({ crumbs, loadingKey, children }: PageShellProps) => {
  const crumbSlot = useContext(CrumbSlotContext);
  const isLoading = useSampleLoading(loadingKey);
  // A page that had to load has already made its entrance, so it does not make it twice.
  const [waited] = useState(isLoading);

  return (
    <PageLoadingContext.Provider value={isLoading}>
      <main className={isLoading ? "app-main flex flex-col gap-5 p-7 pb-10 my-0 mx-auto box-border max-md:pr-4 max-md:pl-4 skeleton-rows pointer-events-none select-none" : "app-main flex flex-col gap-5 p-7 pb-10 my-0 mx-auto box-border max-md:pr-4 max-md:pl-4"} aria-busy={isLoading} data-waited={waited && !isLoading ? "" : undefined} inert={isLoading}>
        {crumbSlot && createPortal(<Breadcrumbs key={crumbs.map((crumb) => crumb.label).join("/")} crumbs={crumbs} />, crumbSlot)}
        {children}
      </main>
    </PageLoadingContext.Provider>
  );
};

interface PageHeaderProps {
  title: string;
  description: string;
  /** A short line above the title. */
  eyebrow?: string;
  /** How many records the page holds, shown beside the title. */
  count?: number;
  /** The list this page was opened from. Shows a back arrow left of the title. */
  backTo?: string;
  /** Buttons on the right. Hide any the signed-in role may not use. */
  children?: ReactNode;
}

export const PageHeader = ({ title, description, eyebrow, count, backTo, children }: PageHeaderProps) => (
  <div className="flex flex-wrap items-end gap-3">
    <div className="grid flex-[1_1_17.5rem] gap-1">
      <div className="flex items-start gap-3">
        {backTo && <LinkButton variant="secondary" shape="square" href={backTo} aria-label="Back to list" icon={<Icon.ArrowLeft size={16} />} />}
        <div className="grid min-w-0 gap-1">
          {eyebrow && <span className="t-small">{eyebrow}</span>}
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="t-page">{title}</h1>
            {count !== undefined && <span className="badge inline-flex items-center gap-1.5 py-0 px-2 whitespace-nowrap tone-mute">{count}</span>}
          </div>
          <p className="t-sub">{description}</p>
        </div>
      </div>
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);
