import { useSidebar } from "@cloudflare/kumo";

import { Avatar } from "@/components/shared/person";

import { useAuthStore } from "@/stores/auth-store";
import { formatStatusLabel } from "@/utils/format-status-label";

export const SidebarUser = () => {
  const user = useAuthStore((state) => state.user);
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const name = user?.name ?? "";

  return (
    <div aria-label={collapsed ? "Signed in user" : undefined} className={collapsed ? "side-user flex items-center gap-2.5 py-1.5 justify-center pr-0 pl-0" : "side-user flex items-center gap-2.5 py-1.5 px-2"}>
      <Avatar name={name} />
      {!collapsed && (
        <span className="min-w-0">
          <span className="who-name block truncate">{name}</span>
          <span className="who-meta block">{formatStatusLabel(user?.role ?? "")}</span>
        </span>
      )}
    </div>
  );
};
