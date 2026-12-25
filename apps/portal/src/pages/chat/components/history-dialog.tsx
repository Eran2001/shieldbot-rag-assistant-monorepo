import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";

import { Modal } from "@/components/shared/modal";
import { OverlayHeading } from "@/components/shared/overlay-heading";

import { useOverlay } from "@/hooks/use-overlay";

import { ChatHistory } from "./chat-history";

/** The chat list on a narrow screen. It closes once a chat is picked. */
export const HistoryDialog = ({ activeId, onClose }: { activeId?: string; onClose: () => void }) => {
  const overlay = useOverlay(onClose);
  const { pathname } = useLocation();
  const openedAt = activeId ? `/chat/${activeId}` : "/chat";

  useEffect(() => {
    if (pathname !== openedAt) overlay.close();
  }, [pathname]);

  return (
    <Modal overlay={overlay}>
      <OverlayHeading title="Your chats" description="Pick one to continue it." />
      <div className="overlay-body flex-1 overflow-y-auto py-4 px-5" data-lenis-prevent>
        <ChatHistory activeId={activeId} />
      </div>
    </Modal>
  );
};
