import { askAhead } from "@/lib/ask-ahead";
import { chatQuery, chatsPageQuery } from "@/queries/chat-queries";
import { FIRST_HANDOFFS_PAGE, handoffQuery, handoffsPageQuery } from "@/queries/handoff-queries";

/* What each page asks for before it is drawn. Sample data asks for nothing. */
export const loadChats = () => askAhead(chatsPageQuery(1));

export const loadChat = ({ params }: { params: { chatId: string } }) =>
  Promise.all([askAhead(chatsPageQuery(1)), askAhead(chatQuery(params.chatId))]);

export const loadHandoffs = () => askAhead(handoffsPageQuery(FIRST_HANDOFFS_PAGE));

export const loadHandoff = ({ params }: { params: { handoffId: string } }) => askAhead(handoffQuery(params.handoffId));
