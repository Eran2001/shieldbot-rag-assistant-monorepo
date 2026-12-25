import { useQuery } from "@tanstack/react-query";

import { isConnected } from "@/config/api";
import { usePageNumber } from "@/hooks/use-page-number";
import { usePaged, type Paged } from "@/hooks/use-paged";
import { chatsPageQuery } from "@/queries/chat-queries";
import { useChatStore } from "@/stores/chat-store";
import type { Chat } from "@/types/chat-types";
import { serverPages } from "@/utils/server-pages";

interface ChatList {
  rows: Chat[];
  pages: Paged;
  isFailed: boolean;
  retry: () => void;
}

const useServerChats = (): ChatList => {
  const [page, setPage] = usePageNumber("chats");
  const { data, isError, isPlaceholderData, refetch } = useQuery(chatsPageQuery(page));

  return {
    rows: data?.result ?? [],
    pages: serverPages({ page, setPage, total: data?.total || 0, isStale: !data || isPlaceholderData }),
    isFailed: isError,
    retry: () => void refetch(),
  };
};

const useSampleChats = (): ChatList => {
  const chats = useChatStore((state) => state.chats);
  const paged = usePaged(chats.map((item) => item.chat));

  return { rows: paged.rows, pages: paged, isFailed: false, retry: () => {} };
};

export const useChatList = isConnected ? useServerChats : useSampleChats;
