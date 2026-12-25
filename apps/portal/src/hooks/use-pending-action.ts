import { useEffect, useRef, useState } from "react";

import { isConnected } from "@/config/api";
import { attempt } from "@/utils/attempt";

const SAMPLE_SAVE_MS = 700;

/*
 * Shows a button's loading state around a save, until the request answers. On sample data there is
 * no request, so a short wait stands in for it.
 */
export const usePendingAction = (delayMs = SAMPLE_SAVE_MS) => {
  const [isPending, setPending] = useState(false);
  const busy = useRef(false);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const finish = async (action: () => void | Promise<void>) => {
    await attempt(action);
    busy.current = false;
    setPending(false);
  };

  const run = (action: () => void | Promise<void>) => {
    // A second press while one is running does nothing, so nothing is saved twice.
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    timer.current = window.setTimeout(() => finish(action), isConnected ? 0 : delayMs);
  };

  return { isPending, run };
};
