import type { MouseEvent, ReactNode } from "react";

import { OpenName } from "@/components/shared/open-name";
import { Avatar } from "@/components/shared/person";
import { RowMenu, type RowAction } from "@/components/shared/row-menu";

interface RecordCardProps {
  name: string;
  meta: string;
  badge?: ReactNode;
  /** Colours the initials. */
  tone?: Parameters<typeof Avatar>[0]["tone"];
  onOpen?: () => void;
  actions: RowAction[];
  /** The lines under the name. */
  children: ReactNode;
}

/** One record of a list, as a card. The whole card opens it. */
export const RecordCard = ({ name, meta, badge, tone, onOpen, actions, children }: RecordCardProps) => {
  const handleClick = (event: MouseEvent<HTMLLIElement>) => {
    const target = event.target;
    if (!(target instanceof Element) || !event.currentTarget.contains(target)) return;
    if (!target.closest("a, button") && !window.getSelection()?.toString()) onOpen?.();
  };

  return (
    <li className={onOpen ? "panel min-w-0 py-4 px-5 card-click grid gap-3 [align-content:start] cursor-pointer" : "panel min-w-0 py-4 px-5 grid content-start gap-3"} onClick={handleClick}>
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar name={name} tone={tone} />
        <div className="min-w-0 flex-1">
          {onOpen ? <OpenName onOpen={onOpen}><span className="who-name block truncate">{name}</span></OpenName> : <span className="who-name block truncate">{name}</span>}
          <span className="who-meta block truncate">{meta}</span>
        </div>
        {badge}
        <RowMenu name={name} actions={actions} />
      </div>
      {children}
    </li>
  );
};
