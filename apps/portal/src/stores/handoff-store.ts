import { create } from "zustand";

import { isConnected } from "@/config/api";
import { SAMPLE_HANDOFFS } from "@/constant/sample-data";
import type { Handoff } from "@/types/handoff-types";

interface HandoffState {
  handoffs: Handoff[];
  resolve: (id: string, note: string) => void;
}

/* Sample data only. */
export const useHandoffStore = create<HandoffState>((set) => ({
  handoffs: isConnected ? [] : SAMPLE_HANDOFFS,
  resolve: (id, note) =>
    set(({ handoffs }) => ({
      handoffs: handoffs.map((item) => (item.id === id ? { ...item, note, status: "RESOLVED", resolvedAt: new Date().toISOString() } : item)),
    })),
}));
