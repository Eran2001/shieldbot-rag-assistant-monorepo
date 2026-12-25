import { useEffect, useState } from "react";

import { isConnected } from "@/config/api";

const SAMPLE_LOAD_MS = 650;

const loaded = new Set<string>();

/*
 * True for a moment the first time a screen is opened, so the sample records show a loading state.
 * With the API the records are read before the first page opens, so nothing is made to wait.
 */
export const useSampleLoading = (screen: string) => {
  const [isLoading, setLoading] = useState(() => !isConnected && !loaded.has(screen));

  useEffect(() => {
    if (isConnected || loaded.has(screen)) return;
    const timer = window.setTimeout(() => {
      loaded.add(screen);
      setLoading(false);
    }, SAMPLE_LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [screen]);

  return isLoading;
};
