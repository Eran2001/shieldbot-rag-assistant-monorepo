import { Button } from "@cloudflare/kumo";

import { Modal } from "@/components/shared/modal";
import { OverlayHeading } from "@/components/shared/overlay-heading";

import { SUPPORT_CONTACT } from "@/constant/support-contact";
import { useOverlay } from "@/hooks/use-overlay";

export const SupportDialog = ({ onClose }: { onClose: () => void }) => {
  const overlay = useOverlay(onClose);
  const { email, phone } = SUPPORT_CONTACT;

  return (
    <Modal overlay={overlay}>
      <OverlayHeading title="Contact support" description="Tell us what happened and we will help." />
      <div className="overlay-body flex-1 overflow-y-auto py-4 px-5">
        <dl className="def-list grid grid-cols-[8.75rem_1fr] gap-y-2.5 gap-x-3 m-0">
          {email && (
            <div className="contents">
              <dt>Email</dt>
              <dd><a className="t-link" href={`mailto:${email}`}>{email}</a></dd>
            </div>
          )}
          {phone && (
            <div className="contents">
              <dt>Phone</dt>
              <dd><a className="t-link" href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></dd>
            </div>
          )}
        </dl>
      </div>
      <div className="overlay-foot flex flex-wrap justify-end gap-2 py-3 px-5">
        <Button variant="secondary" onClick={() => overlay.close()}>Close</Button>
      </div>
    </Modal>
  );
};
