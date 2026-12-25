import { useEffect, useRef } from "react";
import { Button } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";
import { MessageThread } from "@/components/shared/message-thread";
import { LoadError, StatePanel } from "@/components/shared/state-panel";

import { EXAMPLE_QUESTIONS } from "@/constant/chat-data";
import { useChat } from "@/hooks/use-chat";

import { useChatPage } from "../use-chat-page";
import { Composer } from "./composer";

const Welcome = ({ onPick }: { onPick: (question: string) => void }) => (
  <StatePanel title="How can we help?" description="Answers come from our policy documents and show their sources." icon={<Icon.MessageSquare size={20} />}>
    <div className="flex flex-wrap justify-center gap-2">
      {EXAMPLE_QUESTIONS.map((question) => (
        <Button key={question} variant="secondary" className="example-question max-w-full whitespace-normal py-2" onClick={() => onPick(question)}>{question}</Button>
      ))}
    </div>
  </StatePanel>
);

/** The question just sent, shown while its answer is on the way. */
const Waiting = ({ question }: { question: string }) => (
  <ul className="grid gap-3 p-0 m-0 list-none" aria-live="polite">
    <li className="flex justify-end">
      <p className="bubble bubble-mine bubble-text m-0 py-2.5 px-4 whitespace-pre-wrap">{question}</p>
    </li>
    <li className="flex justify-start">
      <p className="bubble bubble-waiting panel t-sub m-0 py-3 px-4">Searching the documents…</p>
    </li>
  </ul>
);

export const Conversation = ({ chatId }: { chatId?: string }) => {
  const chat = useChat(chatId);
  const page = useChatPage(chatId);
  const end = useRef<HTMLDivElement>(null);

  // The newest message stays in view.
  useEffect(() => {
    if (chat.messages.length || page.asked) end.current?.scrollIntoView({ block: "end" });
  }, [chat.messages.length, page.asked]);

  if (chat.isFailed) return <LoadError title="This chat could not be opened" onRetry={chat.retry} />;

  return (
    <div className="chat-main flex flex-col gap-3 min-w-0">
      <div className="flex flex-1 flex-col justify-end gap-3">
        {!chatId && !page.asked && <Welcome onPick={page.handleSend} />}
        {chat.messages.length > 0 && <MessageThread messages={chat.messages} />}
        {page.asked && <Waiting question={page.asked} />}
        <div ref={end} />
      </div>
      <Composer draft={page.draft} isSending={page.isSending} onChange={page.setDraft} onSend={page.handleSend} />
    </div>
  );
};
