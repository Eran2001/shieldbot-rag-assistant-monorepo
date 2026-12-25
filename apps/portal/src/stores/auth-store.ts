import { create } from "zustand";

import { isConnected } from "@/config/api";
import { SAMPLE_USER } from "@/constant/sample-data";
import { queryClient } from "@/lib/query-client";
import { authService } from "@/services/auth-service";
import type { AppUser } from "@/types/user-types";
import { unwrap } from "@/utils/unwrap";

interface AuthState {
  user: AppUser | null;
  isAuthenticated: boolean;
  login: (user: AppUser) => void;
  /** Asks the API who the cookie belongs to, such as after a reload. Does nothing on sample data. */
  restore: () => Promise<void>;
  logout: () => Promise<void>;
}

/* Global state that is the same for every page: who is signed in. Sample data opens signed in as a sample Admin.
   Connected, the API's cookie is the truth and this store only mirrors it: nothing is kept in browser storage. */
export const useAuthStore = create<AuthState>((set) => ({
  user: isConnected ? null : SAMPLE_USER,
  isAuthenticated: !isConnected,
  login: (user) => set({ user, isAuthenticated: true }),
  restore: async () => {
    if (!isConnected) return;
    try {
      set({ user: unwrap(await authService.me()), isAuthenticated: true });
    } catch {
      // No live session: the guard sends the person to sign in.
      set({ user: null, isAuthenticated: false });
    }
  },
  logout: async () => {
    if (isConnected) await authService.logout();
    queryClient.clear();
    set({ user: null, isAuthenticated: false });
  },
}));
