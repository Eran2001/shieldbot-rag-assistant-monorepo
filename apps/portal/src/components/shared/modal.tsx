import type { ReactNode } from "react";
import { Dialog } from "@cloudflare/kumo";

import type { Overlay } from "@/hooks/use-overlay";

interface ModalProps {
  /** From `useOverlay`, so it can open and close smoothly. */
  overlay: Overlay;
  /** Wider, for forms with two columns. */
  wide?: boolean;
  /** The widest, for a guide that should be read without scrolling. */
  huge?: boolean;
  children: ReactNode;
}

/** A box in the middle of the screen. Every form and quick view opens in one. */
export const Modal = ({ overlay, wide = false, huge = false, children }: ModalProps) => (
  <Dialog.Root open={overlay.open} onOpenChange={overlay.handleOpenChange} onOpenChangeComplete={overlay.handleOpenChangeComplete}>
    <Dialog className={huge ? "modal modal-huge flex flex-col p-0" : "modal flex flex-col p-0"} size={wide || huge ? "xl" : "lg"}>{children}</Dialog>
  </Dialog.Root>
);
