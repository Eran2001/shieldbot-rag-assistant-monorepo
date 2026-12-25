import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { isConnected } from "@/config/api";
import { SAMPLE_USER } from "@/constant/sample-data";
import { usePendingAction } from "@/hooks/use-pending-action";
import { registerSchema, type RegisterValues } from "@/schemas/auth-schema";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";
import { unwrap } from "@/utils/unwrap";

export const useRegister = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const saving = usePendingAction();
  const form = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { name: "", email: "", password: "" } });

  const handleSubmit = form.handleSubmit((values) =>
    saving.run(async () => {
      login(isConnected ? unwrap(await authService.register(values)) : SAMPLE_USER);
      await navigate({ to: "/chat" });
    }),
  );

  return { register: form.register, errors: form.formState.errors, handleSubmit, isSaving: saving.isPending };
};
