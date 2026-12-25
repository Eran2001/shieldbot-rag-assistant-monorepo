import { useQuery } from "@tanstack/react-query";

import { isConnected } from "@/config/api";
import { useDebounced } from "@/hooks/use-debounced";
import { usePageNumber } from "@/hooks/use-page-number";
import { usePaged, type Paged } from "@/hooks/use-paged";
import { handoffsPageQuery } from "@/queries/handoff-queries";
import { useHandoffStore } from "@/stores/handoff-store";
import type { Handoff, HandoffTab } from "@/types/handoff-types";
import { filterHandoffs } from "@/utils/filter-handoffs";
import { serverPages } from "@/utils/server-pages";

interface HandoffsList {
  rows: Handoff[];
  pages: Paged;
  isEmpty: boolean;
  isFailed: boolean;
  retry: () => void;
}

const useServerHandoffs = (tab: HandoffTab, search: string): HandoffsList => {
  const words = useDebounced(search);
  const [page, setPage] = usePageNumber(`${tab}|${words}`);
  const { data, isError, isPlaceholderData, refetch } = useQuery(handoffsPageQuery({ tab, search: words, page }));

  return {
    rows: data?.result ?? [],
    pages: serverPages({ page, setPage, total: data?.total || 0, isStale: !data || isPlaceholderData }),
    isEmpty: data?.total === 0,
    isFailed: isError,
    retry: () => void refetch(),
  };
};

const useSampleHandoffs = (tab: HandoffTab, search: string): HandoffsList => {
  const handoffs = useHandoffStore((state) => state.handoffs);
  const shown = filterHandoffs(handoffs, tab, search);
  const paged = usePaged(shown, `${tab}|${search}`);

  return { rows: paged.rows, pages: paged, isEmpty: shown.length === 0, isFailed: false, retry: () => {} };
};

export const useHandoffsList = isConnected ? useServerHandoffs : useSampleHandoffs;
