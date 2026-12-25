import { useMutation } from "@tanstack/react-query";

import { isConnected } from "@/config/api";
import { queryClient } from "@/lib/query-client";
import { chatService } from "@/services/chat-service";
import { useChatStore } from "@/stores/chat-store";
import { unwrap } from "@/utils/unwrap";

import { CHATS_KEY } from "./chat-queries";

/** Asks in a chat, or starts one. Answers with the chat's id. */
export const useAsk = (chatId?: string) =>
  useMutation({
    mutationFn: async (question: string) => {
      if (!isConnected) return useChatStore.getState().ask(question, chatId);
      const response = chatId ? await chatService.ask(chatId, question) : await chatService.start(question);
      return unwrap(response).chatId;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [CHATS_KEY] }),
  });
