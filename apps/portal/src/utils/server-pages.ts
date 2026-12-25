import { LIST_PAGE_SIZE } from "@/constant/list-data";

interface ServerPageState {
  page: number;
  setPage: (page: number) => void;
  total: number;
  /** True while the rows shown still belong to the page before. */
  isStale: boolean;
}

/** What a list draws its pager from when the server holds the rows. */
export const serverPages = ({ page, setPage, total, isStale }: ServerPageState) => {
  const last = Math.max(1, Math.ceil(total / LIST_PAGE_SIZE));
  // The last page can empty, such as after a record moves to another tab.
  if (!isStale && page > last) setPage(last);
  return { page, total, setPage };
};
