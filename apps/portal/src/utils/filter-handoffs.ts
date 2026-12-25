import type { Handoff, HandoffTab } from "@/types/handoff-types";

export const filterHandoffs = (handoffs: Handoff[], tab: HandoffTab, search: string) => {
  const words = search.trim().toLowerCase();
  return handoffs.filter(
    (item) =>
      (tab === "all" || item.status === tab) &&
      [item.customer, item.email, item.question].some((value) => value.toLowerCase().includes(words)),
  );
};
