import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";

import { usePendingAction } from "@/hooks/use-pending-action";
import { useAsk } from "@/queries/chat-mutations";

export const useChatPage = (chatId?: string) => {
  const navigate = useNavigate();
  const ask = useAsk(chatId);
  const sending = usePendingAction();
  const [draft, setDraft] = useState("");
  const [asked, setAsked] = useState("");
  const isHere = useRef(true);

  useEffect(() => {
    isHere.current = true;
    return () => {
      isHere.current = false;
    };
  }, []);

  const handleSend = (text: string) => {
    const question = text.trim();
    if (!question || sending.isPending) return;
    setAsked(question);
    setDraft("");
    sending.run(async () => {
      try {
        const id = await ask.mutateAsync(question);
        // Someone who has moved to another chat meanwhile is not pulled back.
        if (!chatId && isHere.current) await navigate({ to: "/chat/$chatId", params: { chatId: id } });
      } catch (error) {
        setDraft(question);
        throw error;
      } finally {
        setAsked("");
      }
    });
  };

  return { draft, setDraft, asked, isSending: sending.isPending, handleSend };
};
