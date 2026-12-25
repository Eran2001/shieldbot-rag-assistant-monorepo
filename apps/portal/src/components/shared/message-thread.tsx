import { useState } from "react";

import { SourceDialog } from "@/components/shared/source-dialog";

import type { Citation, Message } from "@/types/chat-types";

const Sources = ({ citations, onOpen }: { citations: Citation[]; onOpen: (citation: Citation) => void }) => (
  <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
    <span className="t-small">Sources</span>
    {citations.map((citation) => (
      <button key={`${citation.doc_id}-${citation.section}`} type="button" className="source-chip py-1 px-2.5 cursor-pointer" onClick={() => onOpen(citation)}>
        {citation.title}: {citation.section}
      </button>
    ))}
  </div>
);

export const Bubble = ({ message, onOpenSource }: { message: Message; onOpenSource: (citation: Citation) => void }) => {
  const isMine = message.role === "user";

  return (
    <li className={isMine ? "flex justify-end" : "flex justify-start"}>
      <div className={isMine ? "bubble bubble-mine py-2.5 px-4" : "bubble panel py-3 px-4"}>
        <p className="bubble-text m-0 whitespace-pre-wrap">{message.content}</p>
        {message.citations.length > 0 && <Sources citations={message.citations} onOpen={onOpenSource} />}
        {message.handoff && <span className="badge inline-flex items-center gap-1.5 py-0 px-2 mt-2.5 badge-dot tone-warn">Sent to our team</span>}
      </div>
    </li>
  );
};

export const MessageThread = ({ messages }: { messages: Message[] }) => {
  const [source, setSource] = useState<Citation | null>(null);

  return (
    <>
      <ul className="grid gap-3 p-0 m-0 list-none">
        {messages.map((message) => (
          <Bubble key={message.id} message={message} onOpenSource={setSource} />
        ))}
      </ul>
      {source && <SourceDialog citation={source} onClose={() => setSource(null)} />}
    </>
  );
};
