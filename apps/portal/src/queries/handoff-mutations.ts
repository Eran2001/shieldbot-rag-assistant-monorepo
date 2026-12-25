import { useMutation } from "@tanstack/react-query";

import { isConnected } from "@/config/api";
import { queryClient } from "@/lib/query-client";
import { handoffService } from "@/services/handoff-service";
import { useHandoffStore } from "@/stores/handoff-store";

import { HANDOFFS_KEY } from "./handoff-queries";

export const useResolveHandoff = (id: string) =>
  useMutation({
    mutationFn: async (note: string) => {
      if (isConnected) await handoffService.resolve(id, note);
      else useHandoffStore.getState().resolve(id, note);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HANDOFFS_KEY] }),
  });
