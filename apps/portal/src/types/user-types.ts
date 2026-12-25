export type Role = "CUSTOMER" | "STAFF";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
}
