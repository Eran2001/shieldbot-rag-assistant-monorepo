import { LIST_PAGE_SIZE } from "@/constant/list-data";
import { http } from "@/lib/axios";
import type { ApiEnvelope, ListPage } from "@/types/api-types";
import type { Chat, ChatDetail, Reply } from "@/types/chat-types";

/* An answer takes several model calls, so asking waits longer than other requests. */
const ASK_TIMEOUT_MS = 90_000;

export const chatService = {
  list: (page: number) => http.get<ApiEnvelope<ListPage<Chat>>>("/v1/chats", { params: { page, pageSize: LIST_PAGE_SIZE } }),
  get: (id: string) => http.get<ApiEnvelope<ChatDetail>>(`/v1/chats/${id}`),
  start: (question: string) => http.post<ApiEnvelope<Reply>>("/v1/chats", { question }, { timeout: ASK_TIMEOUT_MS }),
  ask: (id: string, question: string) =>
    http.post<ApiEnvelope<Reply>>(`/v1/chats/${id}/messages`, { question }, { timeout: ASK_TIMEOUT_MS }),
};
