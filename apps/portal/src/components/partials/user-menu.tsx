import { useNavigate } from "@tanstack/react-router";
import { DropdownMenu } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";
import { Avatar } from "@/components/shared/person";

import { useAuthStore } from "@/stores/auth-store";
import { attempt } from "@/utils/attempt";

export const UserMenu = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () =>
    void attempt(async () => {
      await logout();
      navigate({ to: "/sign-in" });
    });

  return (
    <DropdownMenu>
      <DropdownMenu.Trigger
        render={
          <button type="button" aria-label="Account menu" className="person-button p-0 cursor-pointer">
            <Avatar name={user?.name ?? ""} />
          </button>
        }
      />
      <DropdownMenu.Content align="end" className="w-60">
        <div className="px-2.5 py-1.5">
          <span className="who-name block">{user?.name}</span>
          <span className="who-meta block">{user?.email}</span>
        </div>
        <DropdownMenu.Separator />
        <DropdownMenu.Item variant="danger" onClick={handleLogout}>
          <Icon.LogOut size={16} aria-hidden /> Logout
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
};
