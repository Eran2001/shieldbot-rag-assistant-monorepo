import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { handoffService } from "@/services/handoff-service";
import type { HandoffListParams } from "@/types/handoff-types";
import { unwrap } from "@/utils/unwrap";

export const HANDOFFS_KEY = "handoffs";

export const FIRST_HANDOFFS_PAGE: HandoffListParams = { tab: "OPEN", search: "", page: 1 };

export const handoffsPageQuery = (params: HandoffListParams) =>
  queryOptions({
    queryKey: [HANDOFFS_KEY, params],
    queryFn: async () => unwrap(await handoffService.list(params)),
    placeholderData: keepPreviousData,
    // New requests arrive while the list is open.
    staleTime: 0,
  });

export const handoffQuery = (id: string) =>
  queryOptions({
    queryKey: [HANDOFFS_KEY, "record", id],
    queryFn: async () => unwrap(await handoffService.get(id)),
    staleTime: 0,
  });
