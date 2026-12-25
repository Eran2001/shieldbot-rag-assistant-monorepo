import type { ReactNode } from "react";

/** The part of a row a keyboard user presses to open it. */
export const OpenName = ({ onOpen, children }: { onOpen: () => void; children: ReactNode }) => (
  <button type="button" className="open-name p-0 cursor-pointer" onClick={onOpen}>
    {children}
  </button>
);
