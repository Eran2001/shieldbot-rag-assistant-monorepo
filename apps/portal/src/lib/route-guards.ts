import { redirect } from "@tanstack/react-router";

import { isConnected } from "@/config/api";
import { useAuthStore } from "@/stores/auth-store";
import type { Permission } from "@/types/permission-types";
import { can } from "@/utils/can";

/* With the API, the person must be signed in. After a reload the store is empty, so the cookie is asked once.
   On sample data everyone is signed in. */
export const requireSession = async () => {
  if (!isConnected) return;
  if (!useAuthStore.getState().isAuthenticated) await useAuthStore.getState().restore();
  if (!useAuthStore.getState().isAuthenticated) throw redirect({ to: "/sign-in" });
};

export const requirePermission = (permission: Permission) => () => {
  if (!can(useAuthStore.getState().user?.role, permission)) throw redirect({ to: "/chat" });
};
