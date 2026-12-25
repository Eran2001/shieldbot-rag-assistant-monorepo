import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { isConnected } from "@/config/api";
import { SAMPLE_USER } from "@/constant/sample-data";
import { usePendingAction } from "@/hooks/use-pending-action";
import { loginSchema, type LoginValues } from "@/schemas/auth-schema";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";
import { unwrap } from "@/utils/unwrap";

/* On sample data nothing is checked: signing in opens the sample account.
   With the API, `authService.login` checks the password and sets the cookie. */
export const useSignIn = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const saving = usePendingAction();
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const handleSubmit = form.handleSubmit((values) =>
    saving.run(async () => {
      login(isConnected ? unwrap(await authService.login(values)) : SAMPLE_USER);
      navigate({ to: "/chat" });
    }),
  );

  return { register: form.register, errors: form.formState.errors, handleSubmit, isSigningIn: saving.isPending };
};
