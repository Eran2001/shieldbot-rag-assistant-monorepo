import { useState } from "react";

/** The page asked for. Changing what is searched or filtered goes back to the first one. */
export const usePageNumber = (filterKey: string) => {
  const [chosen, setChosen] = useState({ filterKey, page: 1 });
  const page = chosen.filterKey === filterKey ? chosen.page : 1;
  const setPage = (next: number) => setChosen({ filterKey, page: next });
  return [page, setPage] as const;
};
