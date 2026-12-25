import type { FormEvent, KeyboardEvent } from "react";
import { Button, InputArea } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";

import { QUESTION_LIMIT } from "@/constant/chat-data";

interface ComposerProps {
  draft: string;
  isSending: boolean;
  onChange: (draft: string) => void;
  onSend: (draft: string) => void;
}

export const Composer = ({ draft, isSending, onChange, onSend }: ComposerProps) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSend(draft);
  };

  // Enter sends, Shift+Enter starts a new line. An Enter that picks a typed word does neither.
  const handleKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (!(event.target instanceof HTMLTextAreaElement)) return;
    event.preventDefault();
    onSend(draft);
  };

  return (
    <form className="composer flex sticky bottom-0 items-end gap-2 py-3" onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
      <div className="fill-field flex-1 min-w-0">
        <InputArea aria-label="Your question" className="w-full" rows={2} maxLength={QUESTION_LIMIT} placeholder="Ask about your insurance…" value={draft} onValueChange={onChange} />
      </div>
      <Button type="submit" variant="primary" size="lg" icon={<Icon.Send size={16} />} loading={isSending} disabled={!draft.trim()}>Send</Button>
    </form>
  );
};
