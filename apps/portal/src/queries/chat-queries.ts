import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { chatService } from "@/services/chat-service";
import { unwrap } from "@/utils/unwrap";

export const CHATS_KEY = "chats";

export const chatsPageQuery = (page: number) =>
  queryOptions({
    queryKey: [CHATS_KEY, page],
    queryFn: async () => unwrap(await chatService.list(page)),
    placeholderData: keepPreviousData,
  });

export const chatQuery = (id: string) =>
  queryOptions({
    queryKey: [CHATS_KEY, "record", id],
    queryFn: async () => unwrap(await chatService.get(id)),
  });
