import { formatStatusLabel } from "@/utils/format-status-label";

export type Status = "ACTIVE" | "PENDING" | "PAID" | "OVERDUE" | "INACTIVE" | "CANCELLED" | "OPEN" | "RESOLVED";

type Tone = "tone-ok" | "tone-warn" | "tone-bad" | "tone-info" | "tone-mute";

/* Colour never carries the meaning alone: every badge says the status in words. */
const TONES: Record<Status, Tone> = {
  ACTIVE: "tone-info",
  PAID: "tone-ok",
  PENDING: "tone-warn",
  OVERDUE: "tone-bad",
  INACTIVE: "tone-mute",
  CANCELLED: "tone-mute",
  OPEN: "tone-warn",
  RESOLVED: "tone-ok",
};

export const statusTone = (status: Status) => TONES[status];

/** A badge that names a state has a dot. Counts, roles and amounts are not states: use `badge tone-mute`. */
export const StatusBadge = ({ status }: { status: Status }) => (
  <span className={`badge inline-flex items-center gap-1.5 py-0 px-2 whitespace-nowrap badge-dot ${TONES[status]}`}>{formatStatusLabel(status)}</span>
);
