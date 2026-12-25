import type { ReactNode } from "react";
import { Tabs } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";

import type { ListView, useListView } from "@/hooks/use-list-view";

const choice = (name: string, icon: ReactNode) => (
  <span className="view-choice grid place-items-center" title={`${name} view`}>
    {icon}
    <span className="sr-only">{name}</span>
  </span>
);

const VIEWS: { value: ListView; label: ReactNode }[] = [
  { value: "table", label: choice("Table", <Icon.List size={16} aria-hidden />) },
  { value: "cards", label: choice("Grid", <Icon.LayoutGrid size={16} aria-hidden />) },
];

/** Table or grid, in a page's filter row. Below 64rem it is hidden and cards show. */
export const ViewToggle = ({ list }: { list: ReturnType<typeof useListView> }) => (
  <div className="flex max-lg:hidden" role="group" aria-label="View">
    <Tabs tabs={VIEWS} value={list.view} onValueChange={(next) => list.setView(next === "cards" ? "cards" : "table")} />
  </div>
);
