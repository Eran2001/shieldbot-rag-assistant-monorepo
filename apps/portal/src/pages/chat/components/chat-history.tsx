import { Link } from "@tanstack/react-router";
import { LinkButton } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";
import { ListPager } from "@/components/shared/list-pager";
import { LoadError } from "@/components/shared/state-panel";

import { useChatList } from "@/hooks/use-chat-list";
import { formatDate } from "@/utils/format-date";

export const ChatHistory = ({ activeId }: { activeId?: string }) => {
  const chats = useChatList();

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-2">
      <LinkButton variant="secondary" href="/chat" className="w-full justify-center" icon={<Icon.Plus size={16} />}>New chat</LinkButton>
      {chats.isFailed && <LoadError title="Your chats could not be loaded" onRetry={chats.retry} />}
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-1 p-0 m-0 list-none">
        {chats.rows.map((chat) => (
          <li key={chat.id}>
            <Link to="/chat/$chatId" params={{ chatId: chat.id }} aria-current={chat.id === activeId ? "page" : undefined} className="chat-item block py-2 px-2.5">
              <span className="who-name block truncate">{chat.title}</span>
              <span className="who-meta block">{formatDate(chat.updatedAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ListPager pages={chats.pages} />
    </div>
  );
};
