import type { ChatDetail, Message } from "@/types/chat-types";
import type { Handoff } from "@/types/handoff-types";
import type { AppUser } from "@/types/user-types";

/* Made-up data for running without the API. None of it comes from the real knowledge base. */
export const SAMPLE_USER: AppUser = { id: "u-1", name: "Sample Staff", email: "staff@example.com", role: "STAFF" };

export const SAMPLE_ANSWER: Omit<Message, "id" | "createdAt"> = {
  role: "assistant",
  content: "This is a sample answer. Connect the API to get answers from your documents.",
  status: "answered",
  citations: [{ doc_id: "S-1", title: "Sample policy", section: "Claims", text: "Sample text of the section the answer came from." }],
  handoff: false,
};

const AT = "2026-12-01T09:00:00Z";

export const SAMPLE_CHATS: ChatDetail[] = [
  {
    chat: { id: "c-1", title: "How long do I have to make a claim?", createdAt: AT, updatedAt: AT },
    messages: [
      { id: "m-1", role: "user", content: "How long do I have to make a claim?", status: "", citations: [], handoff: false, createdAt: AT },
      { ...SAMPLE_ANSWER, id: "m-2", createdAt: AT, content: "In this sample policy, a claim must be made within 30 days." },
    ],
  },
];

export const SAMPLE_HANDOFFS: Handoff[] = [
  { id: "h-1", chatId: "c-1", customer: "Sample Customer", email: "customer@example.com", question: "My claim is late and I am unhappy.", status: "OPEN", note: "", createdAt: AT, resolvedAt: null },
];
