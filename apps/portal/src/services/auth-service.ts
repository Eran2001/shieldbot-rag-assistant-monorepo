import { http } from "@/lib/axios";
import type { LoginValues, RegisterValues } from "@/schemas/auth-schema";
import type { ApiEnvelope } from "@/types/api-types";
import type { AppUser } from "@/types/user-types";

type Done = ApiEnvelope<{ message: string }>;

/* Signing in is a cookie the API sets: nothing is kept in the browser's storage. */
export const authService = {
  login: ({ email, password }: LoginValues) => http.post<ApiEnvelope<AppUser>>("/v1/auth/login", { email, password }),
  register: (values: RegisterValues) => http.post<ApiEnvelope<AppUser>>("/v1/auth/register", values),
  forgotPassword: (email: string) => http.post<Done>("/v1/auth/forgot-password", { email }),
  resetPassword: (token: string, password: string) => http.post<ApiEnvelope<AppUser>>("/v1/auth/reset-password", { token, password }),
  logout: () => http.post<Done>("/v1/auth/logout"),
  /** Who the cookie belongs to, or a 401 when nobody is signed in. */
  me: () => http.get<ApiEnvelope<AppUser>>("/v1/me"),
};
