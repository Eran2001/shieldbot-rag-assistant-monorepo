import { Pagination } from "@cloudflare/kumo";

import { LIST_PAGE_SIZE } from "@/constant/list-data";
import type { Paged } from "@/hooks/use-paged";

/** "1-20 of 45" with the previous and next buttons. Nothing when the list fits on one page. */
export const ListPager = ({ pages }: { pages: Paged }) => {
  if (pages.total <= LIST_PAGE_SIZE) return null;

  return (
    <Pagination page={pages.page} setPage={pages.setPage} perPage={LIST_PAGE_SIZE} totalCount={pages.total} className="w-full justify-between">
      <Pagination.Info>{({ pageShowingRange, totalCount }) => `${pageShowingRange} of ${totalCount}`}</Pagination.Info>
      <Pagination.Controls controls="simple" className="grow-0" />
    </Pagination>
  );
};
