import type { Message } from "@/types/chat-types";

export type HandoffStatus = "OPEN" | "RESOLVED";

export type HandoffTab = "all" | HandoffStatus;

export interface Handoff {
  id: string;
  chatId: string;
  customer: string;
  email: string;
  question: string;
  status: HandoffStatus;
  note: string;
  createdAt: string;
  resolvedAt: string | null;
}

export interface HandoffDetail {
  handoff: Handoff;
  messages: Message[];
}

export interface HandoffListParams {
  tab: HandoffTab;
  search: string;
  page: number;
}
