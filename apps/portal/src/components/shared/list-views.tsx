import type { ReactNode } from "react";

import { LIST_PAGE_SIZE } from "@/constant/list-data";
import type { ListView } from "@/hooks/use-list-view";
import type { Paged } from "@/hooks/use-paged";

import { ListPager } from "./list-pager";

interface ListViewsProps {
  view: ListView;
  table: ReactNode;
  cards: ReactNode;
  /** A line under either view. */
  footer?: ReactNode;
  /** For a paged list. Past one page, the pager takes the place of the footer. */
  pages?: Paged;
}

/** One list, drawn as a table or as a grid of cards. */
export const ListViews = ({ view, table, cards, footer, pages }: ListViewsProps) => {
  const foot = pages && pages.total > LIST_PAGE_SIZE ? <ListPager pages={pages} /> : footer;
  const tableShows = view === "cards" ? "hidden" : "flex max-lg:hidden";
  const cardsShow = view === "cards" ? "grid" : "hidden max-lg:grid";

  return (
    <div className="list-views">
      <section className={`panel panel-column min-w-0 flex-col overflow-hidden ${tableShows}`}>
        {/* relative keeps hidden screen-reader labels inside, so they cannot widen the page. overflow-y-hidden stops an up-and-down scrollbar flashing while rows slide in. */}
        <div className="table-scroll relative overflow-x-auto overflow-y-hidden">{table}</div>
        {foot && <div className="panel-foot mt-auto" data-value="">{foot}</div>}
      </section>
      <div className={`gap-2.5 ${cardsShow}`}>
        <ul className="card-grid grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-3 p-0 m-0">{cards}</ul>
        {foot && <div className="t-note px-1">{foot}</div>}
      </div>
    </div>
  );
};
