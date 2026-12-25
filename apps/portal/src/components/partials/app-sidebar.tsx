import { useLocation } from "@tanstack/react-router";
import { Sidebar } from "@cloudflare/kumo";

import { SidebarUser } from "@/components/partials/user-profile";

import { SECTIONS, type NavItem } from "@/constant/sidebar-nav-links";
import { useAuthStore } from "@/stores/auth-store";
import { can } from "@/utils/can";

const isAt = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** An item with pages under it opens and closes them. It starts open on one of them. */
const NavGroup = ({ item, children }: { item: NavItem; children: { href: string; label: string }[] }) => {
  const { pathname } = useLocation();
  const active = children.some((child) => isAt(pathname, child.href));

  return (
    <Sidebar.MenuItem>
      <Sidebar.Collapsible defaultOpen={active}>
        <Sidebar.CollapsibleTrigger
          render={
            <Sidebar.MenuButton icon={<item.icon size={16} aria-hidden className={active ? "nav-icon flex-none nav-icon-active" : "nav-icon flex-none"} />} tooltip={item.label} active={active}>
              <span className="flex-1 truncate">{item.label}</span>
              <Sidebar.MenuChevron />
            </Sidebar.MenuButton>
          }
        />
        <Sidebar.CollapsibleContent>
          <Sidebar.MenuSub>
            {children.map((child) => (
              <Sidebar.MenuSubButton key={child.href} href={child.href} active={isAt(pathname, child.href)}>{child.label}</Sidebar.MenuSubButton>
            ))}
          </Sidebar.MenuSub>
        </Sidebar.CollapsibleContent>
      </Sidebar.Collapsible>
    </Sidebar.MenuItem>
  );
};

const NavButton = ({ item }: { item: NavItem }) => {
  const { pathname } = useLocation();
  const active = isAt(pathname, item.href);

  return (
    <Sidebar.MenuButton icon={<item.icon size={16} aria-hidden className={active ? "nav-icon flex-none nav-icon-active" : "nav-icon flex-none"} />} tooltip={item.label} href={item.href} active={active}>
      <span className="flex-1 truncate">{item.label}</span>
    </Sidebar.MenuButton>
  );
};

/** Collapsed, it shows icons only. Hovering it then opens it over the page. */
export const AppSidebar = () => {
  const role = useAuthStore((state) => state.user?.role);
  const sections = SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.permission || can(role, item.permission)),
  })).filter((section) => section.items.length > 0);

  return (
    <Sidebar contentClassName="side-content">
      <Sidebar.Content>
        {sections.map((section) => (
          <Sidebar.Group key={section.label || "main"}>
            {section.label && <Sidebar.GroupLabel>{section.label}</Sidebar.GroupLabel>}
            <Sidebar.Menu>
              {section.items.map((item) => (item.children ? <NavGroup key={item.href} item={item} children={item.children} /> : <NavButton key={item.href} item={item} />))}
            </Sidebar.Menu>
          </Sidebar.Group>
        ))}
      </Sidebar.Content>
      <Sidebar.Footer className="h-auto flex-col items-stretch gap-1 py-2">
        <SidebarUser />
      </Sidebar.Footer>
    </Sidebar>
  );
};
