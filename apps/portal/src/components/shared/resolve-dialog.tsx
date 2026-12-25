import { ReasonDialog } from "@/components/shared/reason-dialog";
import { Notification } from "@/components/ui/custom-toast";

import { useResolveHandoff } from "@/queries/handoff-mutations";

export const ResolveDialog = ({ handoffId, onClose }: { handoffId: string; onClose: () => void }) => {
  const resolve = useResolveHandoff(handoffId);
  const handleSave = async (note: string) => {
    await resolve.mutateAsync(note);
    Notification.success("Request resolved.");
  };

  return (
    <ReasonDialog danger={false} title="Resolve this request" description="Say what was done. The note stays with the request." label="Note" submitLabel="Mark as resolved" placeholder="What was done for the customer?" onSave={handleSave} onClose={onClose} />
  );
};
