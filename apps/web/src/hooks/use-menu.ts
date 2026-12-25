import { useEffect, useState } from "react";

/** The phone menu: open or closed, and closed again by Escape or by going to another page. */
export const useMenu = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  return { open, toggle: () => setOpen((value) => !value), close: () => setOpen(false) };
};
