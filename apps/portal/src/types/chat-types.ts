/* The API's JSON exactly. */
export interface Chat {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface Citation {
  doc_id: string;
  title: string;
  section: string;
  text: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  status: string;
  citations: Citation[];
  handoff: boolean;
  createdAt: string;
}

export interface ChatDetail {
  chat: Chat;
  messages: Message[];
}

export interface Reply {
  chatId: string;
  reply: Message;
}
