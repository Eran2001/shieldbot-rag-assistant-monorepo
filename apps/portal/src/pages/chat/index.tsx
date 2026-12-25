import { useState } from "react";
import { useParams } from "@tanstack/react-router";
import { Button } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";
import { PageShell } from "@/components/shared/page-shell";

import { useChat } from "@/hooks/use-chat";

import { ChatHistory } from "./components/chat-history";
import { Conversation } from "./components/conversation";
import { HistoryDialog } from "./components/history-dialog";

const ChatPage = () => {
  const { chatId } = useParams({ strict: false });
  const { title } = useChat(chatId);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <PageShell loadingKey="chat" crumbs={[{ label: "Chat", to: title ? "/chat" : undefined }, ...(title ? [{ label: title }] : [])]}>
      <div className="flex justify-end lg:hidden">
        <Button variant="secondary" icon={<Icon.History size={16} />} onClick={() => setShowHistory(true)}>Your chats</Button>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden min-w-0 lg:block" aria-label="Your chats">
          <ChatHistory activeId={chatId} />
        </aside>
        {/* The key gives each chat its own draft and waiting state. */}
        <Conversation key={chatId ?? "new"} chatId={chatId} />
      </div>
      {showHistory && <HistoryDialog activeId={chatId} onClose={() => setShowHistory(false)} />}
    </PageShell>
  );
};

export default ChatPage;
