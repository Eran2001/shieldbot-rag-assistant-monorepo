import { useState, type FormEvent } from "react";
import { InputArea } from "@cloudflare/kumo";

import { FormDialog } from "@/components/shared/form-dialog";

import { useOverlay } from "@/hooks/use-overlay";
import { usePendingAction } from "@/hooks/use-pending-action";

interface ReasonDialogProps {
  title: string;
  description: string;
  submitLabel: string;
  placeholder: string;
  onSave: (reason: string) => void | Promise<void>;
  onClose: () => void;
  /** The box's label. */
  label?: string;
  /** The change removes or undoes something. */
  danger?: boolean;
}

/** For changes that must say why. Mount it only while asking. */
export const ReasonDialog = ({ title, description, submitLabel, placeholder, onSave, onClose, label = "Reason", danger = true }: ReasonDialogProps) => {
  const overlay = useOverlay(onClose);
  const saving = usePendingAction();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleChange = (next: string) => {
    setReason(next);
    setError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError("This is required");
      return;
    }
    saving.run(async () => {
      await onSave(reason);
      overlay.close();
    });
  };

  return (
    <FormDialog danger={danger} overlay={overlay} isSaving={saving.isPending} title={title} description={description} submitLabel={submitLabel} onSubmit={handleSubmit}>
      <InputArea label={label} className="w-full" placeholder={placeholder} value={reason} onValueChange={handleChange} error={error || undefined} />
    </FormDialog>
  );
};
