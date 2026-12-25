import { useEffect } from "react";

import { Notification } from "@/components/ui/custom-toast";

import { listenForSessionLoss } from "@/lib/axios";
import { queryClient } from "@/lib/query-client";
import { router } from "@/router";
import { useAuthStore } from "@/stores/auth-store";

/* When the API says the sign-in has ended, such as after a day idle, nothing on screen is true any more:
   clear the store and the cached rows and go to sign in. Call once, at the root. */
export const useSessionLoss = () => {
  useEffect(() => {
    listenForSessionLoss((code) => {
      useAuthStore.setState({ user: null, isAuthenticated: false });
      queryClient.clear();
      if (code === "SUSPENDED") Notification.error("This account has been switched off. Please contact support.");
      void router.navigate({ to: "/sign-in" });
    });
  }, []);
};
