import { useState } from "react";

import { LIST_PAGE_SIZE } from "@/constant/list-data";

/**
 * One page of a long list. `filterKey` is what the person searched or filtered by: changing it goes
 * back to the first page. Totals and exports still use the whole list.
 */
export const usePaged = <T,>(all: T[], filterKey = "") => {
  const [chosen, setChosen] = useState({ filterKey, page: 1 });
  const wanted = chosen.filterKey === filterKey ? chosen.page : 1;
  // The last page can empty, such as after a record moves to another tab.
  const page = Math.min(wanted, Math.max(1, Math.ceil(all.length / LIST_PAGE_SIZE)));
  const start = (page - 1) * LIST_PAGE_SIZE;

  return {
    rows: all.slice(start, start + LIST_PAGE_SIZE),
    page,
    total: all.length,
    setPage: (next: number) => setChosen({ filterKey, page: next }),
  };
};

export type Paged = Omit<ReturnType<typeof usePaged>, "rows">;
