import { useState } from "react";

import { withFade } from "@/lib/motion";

export type ListView = "table" | "cards";

const readView = (key: string): ListView => {
  try {
    return localStorage.getItem(key) === "cards" ? "cards" : "table";
  } catch {
    return "table";
  }
};

/** Table or cards for one list, remembered per list. Below 64rem it is always cards. */
export const useListView = (list: string) => {
  const key = `app.list.${list}`;
  const [view, setSaved] = useState<ListView>(() => readView(key));

  const setView = (next: ListView) =>
    withFade(() => {
      setSaved(next);
      try {
        localStorage.setItem(key, next);
      } catch {
        // Storage is blocked: the choice lasts for this visit only.
      }
    });

  return { view, setView };
};
