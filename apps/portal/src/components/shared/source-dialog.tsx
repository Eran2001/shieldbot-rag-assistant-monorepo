import { Button } from "@cloudflare/kumo";

import { Modal } from "@/components/shared/modal";
import { OverlayHeading } from "@/components/shared/overlay-heading";
import { SourceText } from "@/components/shared/source-text";

import { useOverlay } from "@/hooks/use-overlay";
import type { Citation } from "@/types/chat-types";

/** The section of the document an answer came from. */
export const SourceDialog = ({ citation, onClose }: { citation: Citation; onClose: () => void }) => {
  const overlay = useOverlay(onClose);

  return (
    <Modal overlay={overlay} wide>
      <OverlayHeading title={citation.title} description={citation.section} />
      <div className="overlay-body flex-1 overflow-y-auto py-4 px-5" data-lenis-prevent>
        <SourceText text={citation.text} />
      </div>
      <div className="overlay-foot flex flex-wrap justify-end gap-2 py-3 px-5">
        <Button variant="secondary" onClick={() => overlay.close()}>Close</Button>
      </div>
    </Modal>
  );
};
