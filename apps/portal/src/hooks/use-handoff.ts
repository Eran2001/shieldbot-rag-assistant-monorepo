import { useQuery } from "@tanstack/react-query";

import { isConnected } from "@/config/api";
import { handoffQuery } from "@/queries/handoff-queries";
import { useChatStore } from "@/stores/chat-store";
import { useHandoffStore } from "@/stores/handoff-store";
import type { Message } from "@/types/chat-types";
import type { Handoff } from "@/types/handoff-types";

interface OpenHandoff {
  handoff?: Handoff;
  messages: Message[];
  isFailed: boolean;
  retry: () => void;
}

const useServerHandoff = (id: string): OpenHandoff => {
  const { data, isError, refetch } = useQuery(handoffQuery(id));

  return { handoff: data?.handoff, messages: data?.messages ?? [], isFailed: isError, retry: () => void refetch() };
};

const useSampleHandoff = (id: string): OpenHandoff => {
  const handoff = useHandoffStore((state) => state.handoffs.find((item) => item.id === id));
  const chat = useChatStore((state) => state.chats.find((item) => item.chat.id === handoff?.chatId));

  return { handoff, messages: chat?.messages ?? [], isFailed: !handoff, retry: () => {} };
};

export const useHandoff = isConnected ? useServerHandoff : useSampleHandoff;
