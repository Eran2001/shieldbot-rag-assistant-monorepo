import { Link } from "@tanstack/react-router";
import { useSidebar } from "@cloudflare/kumo";

import symbol from "@/assets/brand/app-symbol.svg";
import symbolDark from "@/assets/brand/app-symbol-dark.svg";

import { APP_NAME } from "@/constant/app-data";
import { useThemeStore } from "@/stores/theme-store";

/** The spot above the sidebar: the mark with the name when open, the mark alone when collapsed. */
export const LogoCell = () => {
  const { open } = useSidebar();
  const isDark = useThemeStore((state) => state.isDark);

  // Collapsed, the left padding centres the 1.75rem logo over the icons of the rail.
  return (
    <Link to="/chat" aria-label={`${APP_NAME} home`} className={open ? "logo-cell hidden flex-none items-center gap-2.5 overflow-hidden box-border md:flex logo-cell-open pl-4" : "logo-cell hidden flex-none items-center gap-2.5 overflow-hidden pl-[calc((var(--sidebar-width-icon)_-_0.0625rem_-_1.75rem)_/_2)] box-border md:flex"}>
      <img src={isDark ? symbolDark : symbol} alt="" width={28} height={28} className="size-7 shrink-0 object-contain" />
      <span className="logo-cell-text min-w-0 whitespace-nowrap">
        <span className="t-strong block truncate">{APP_NAME}</span>
      </span>
    </Link>
  );
};
