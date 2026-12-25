import type { MouseEvent, ReactNode } from "react";

interface ClickRowProps {
  /** Leave out where the row leads nowhere. */
  onOpen?: () => void;
  /** Dims a row whose turn has not come. */
  isWaiting?: boolean;
  children: ReactNode;
}

/* A drag that selected some text, such as a phone number, is not a click on the row. */
const isSelecting = () => !!window.getSelection()?.toString();

/** A table row that opens wherever it is clicked. Put a real button or link on the name for keyboards. */
export const ClickRow = ({ onOpen, isWaiting = false, children }: ClickRowProps) => {
  const handleClick = (event: MouseEvent<HTMLTableRowElement>) => {
    const target = event.target;
    // Buttons and links inside the row do their own job.
    if (target instanceof Element && target.closest("a, button")) return;
    // Clicks in a menu reach here too, although the menu is drawn elsewhere on the page.
    if (target instanceof Node && !event.currentTarget.contains(target)) return;
    if (!isSelecting()) onOpen?.();
  };

  return (
    <tr className={[onOpen && "row-click cursor-pointer", isWaiting && "row-waiting"].filter(Boolean).join(" ") || undefined} onClick={onOpen ? handleClick : undefined}>
      {children}
    </tr>
  );
};
