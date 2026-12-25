import { useAuthStore } from "@/stores/auth-store";
import type { Permission } from "@/types/permission-types";
import { can } from "@/utils/can";

// These checks only hide controls. The API must enforce the same rules.
export const useCan = (permission: Permission | undefined) => {
  const role = useAuthStore((state) => state.user?.role);
  return permission ? can(role, permission) : false;
};
