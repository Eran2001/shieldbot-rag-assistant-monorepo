import { useEffect, useState } from "react";

const TYPING_PAUSE_MS = 300;

/** The value once typing has paused, so a search is not sent for every letter. */
export const useDebounced = (value: string) => {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), TYPING_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [value]);

  return settled;
};
