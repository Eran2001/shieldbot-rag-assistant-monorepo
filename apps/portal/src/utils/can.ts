import { ROLE_PERMISSIONS } from "@/constant/role-permissions";
import type { Permission } from "@/types/permission-types";
import type { Role } from "@/types/user-types";

// This only hides controls. The API must enforce the same rules.
export const can = (role: Role | undefined, permission: Permission) => !!role && ROLE_PERMISSIONS[role].includes(permission);
