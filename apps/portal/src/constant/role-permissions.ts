import type { Permission } from "@/types/permission-types";
import type { Role } from "@/types/user-types";

// Keep this the same as the API's `internal/domain/domain.go`.
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  CUSTOMER: [],
  STAFF: ["handoffs.manage"],
};
