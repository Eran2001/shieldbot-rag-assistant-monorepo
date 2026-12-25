import { Button, Sidebar, Tooltip, useSidebar } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";
import { LogoCell } from "@/components/partials/logo-cell";
import { UserMenu } from "@/components/partials/user-menu";

import { useThemeStore } from "@/stores/theme-store";

/** Opens the sidebar drawer on a phone. */
const MenuButton = () => {
  const { toggleSidebar } = useSidebar();
  return <Button variant="ghost" shape="square" aria-label="Open menu" icon={<Icon.Menu size={18} />} onClick={toggleSidebar} />;
};

const ThemeButton = () => {
  const isDark = useThemeStore((state) => state.isDark);
  const toggleTheme = useThemeStore((state) => state.toggle);

  return (
    <Tooltip
      content={isDark ? "toggle light" : "toggle dark"}
      render={<Button variant="ghost" shape="square" aria-label="Toggle theme" onClick={toggleTheme} icon={isDark ? <Icon.Sun size={16} /> : <Icon.Moon size={16} />} />}
    />
  );
};

export const TopBar = ({ onCrumbSlot }: { onCrumbSlot: (slot: HTMLElement | null) => void }) => (
  <header className="app-top flex sticky top-0 z-45 flex-none items-center gap-2 pr-5 max-md:pr-4 max-md:pl-0">
    <LogoCell />
    <div className="pl-2 md:hidden"><MenuButton /></div>
    <div className="hidden pl-3 md:flex"><Sidebar.Trigger /></div>
    <div ref={onCrumbSlot} className="min-w-0 flex-1" />
    <ThemeButton />
    <UserMenu />
  </header>
);
