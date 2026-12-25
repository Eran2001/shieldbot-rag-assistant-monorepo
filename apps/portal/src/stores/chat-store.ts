import { create } from "zustand";

import { isConnected } from "@/config/api";
import { SAMPLE_ANSWER, SAMPLE_CHATS } from "@/constant/sample-data";
import type { ChatDetail, Message } from "@/types/chat-types";

interface ChatState {
  chats: ChatDetail[];
  /** Adds a question and a made-up answer. Leave out the id to start a chat. Answers with the chat's id. */
  ask: (question: string, chatId?: string) => string;
}

const exchange = (question: string): Message[] => {
  const createdAt = new Date().toISOString();
  return [
    { id: crypto.randomUUID(), role: "user", content: question, status: "", citations: [], handoff: false, createdAt },
    { ...SAMPLE_ANSWER, id: crypto.randomUUID(), createdAt },
  ];
};

/* Sample data only. */
export const useChatStore = create<ChatState>((set) => ({
  chats: isConnected ? [] : SAMPLE_CHATS,
  ask: (question, chatId) => {
    const id = chatId ?? crypto.randomUUID();
    const now = new Date().toISOString();
    set(({ chats }) => {
      const found = chats.find((item) => item.chat.id === id);
      const next = found ?? { chat: { id, title: question.slice(0, 80), createdAt: now, updatedAt: now }, messages: [] };
      const updated = { chat: { ...next.chat, updatedAt: now }, messages: [...next.messages, ...exchange(question)] };
      return { chats: [updated, ...chats.filter((item) => item.chat.id !== id)] };
    });
    return id;
  },
}));
