import type { HandoffTab } from "@/types/handoff-types";

export const HANDOFF_TABS: { value: HandoffTab; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "all", label: "All" },
];
