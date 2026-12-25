import { LIST_PAGE_SIZE } from "@/constant/list-data";
import { http } from "@/lib/axios";
import type { ApiEnvelope, ListPage } from "@/types/api-types";
import type { Handoff, HandoffDetail, HandoffListParams } from "@/types/handoff-types";

export const handoffService = {
  list: ({ tab, search, page }: HandoffListParams) =>
    http.get<ApiEnvelope<ListPage<Handoff>>>("/v1/handoffs", {
      params: { page, pageSize: LIST_PAGE_SIZE, search: search || undefined, status: tab === "all" ? undefined : tab },
    }),
  get: (id: string) => http.get<ApiEnvelope<HandoffDetail>>(`/v1/handoffs/${id}`),
  resolve: (id: string, note: string) => http.post<ApiEnvelope<{ message: string }>>(`/v1/handoffs/${id}/resolve`, { note }),
};
