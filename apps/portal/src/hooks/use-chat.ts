import { useQuery } from "@tanstack/react-query";

import { isConnected } from "@/config/api";
import { chatQuery } from "@/queries/chat-queries";
import { useChatStore } from "@/stores/chat-store";
import type { Message } from "@/types/chat-types";

interface OpenChat {
  title: string;
  messages: Message[];
  isFailed: boolean;
  retry: () => void;
}

/* Without an id there is no chat yet, so there is nothing to ask for. */
const useServerChat = (id?: string): OpenChat => {
  const { data, isError, refetch } = useQuery({ ...chatQuery(id ?? ""), enabled: !!id });

  return { title: data?.chat.title ?? "", messages: data?.messages ?? [], isFailed: isError, retry: () => void refetch() };
};

const useSampleChat = (id?: string): OpenChat => {
  const found = useChatStore((state) => state.chats.find((item) => item.chat.id === id));

  return { title: found?.chat.title ?? "", messages: found?.messages ?? [], isFailed: !!id && !found, retry: () => {} };
};

export const useChat = isConnected ? useServerChat : useSampleChat;
