import symbolOnDark from "@/assets/brand/app-symbol-dark.svg";
import symbolOnLight from "@/assets/brand/app-symbol.svg";

import { APP_NAME } from "@/constant/app-data";
import { useThemeStore } from "@/stores/theme-store";

/** The mark alone, with nothing behind it. Swap the two SVG files in `assets/brand/` for the project's own. */
export const AppLogo = () => {
  const isDark = useThemeStore((state) => state.isDark);

  return <img src={isDark ? symbolOnDark : symbolOnLight} alt={APP_NAME} width={30} height={30} className="h-7 w-auto" />;
};
