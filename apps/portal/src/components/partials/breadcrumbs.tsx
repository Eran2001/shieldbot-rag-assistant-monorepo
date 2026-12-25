import { Fragment } from "react";
import { Link } from "@tanstack/react-router";

import { APP_NAME } from "@/constant/app-data";

export interface Crumb {
  label: string;
  to?: string;
}

export const Breadcrumbs = ({ crumbs }: { crumbs: Crumb[] }) => {
  return (
    <nav aria-label="Breadcrumb" className="crumbs-enter flex min-w-0 items-center gap-2">
      <span className="t-sub hidden whitespace-nowrap lg:inline">{APP_NAME}</span>
      {crumbs.map((crumb, index) => (
        <Fragment key={crumb.label}>
          <span aria-hidden="true" className={index === 0 ? "t-sub hidden lg:inline" : "t-sub"}>/</span>
          {crumb.to ? (
            <Link to={crumb.to} className="t-link whitespace-nowrap">{crumb.label}</Link>
          ) : (
            <span aria-current="page" className="t-medium truncate">{crumb.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
};
