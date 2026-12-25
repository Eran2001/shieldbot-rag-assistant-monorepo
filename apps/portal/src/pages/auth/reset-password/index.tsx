import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { Button } from "@cloudflare/kumo";

import { AuthHeading } from "@/components/shared/auth-heading";
import { PasswordInput } from "@/components/shared/password-input";

import { isConnected } from "@/config/api";
import { SAMPLE_USER } from "@/constant/sample-data";
import { usePendingAction } from "@/hooks/use-pending-action";
import { resetPasswordSchema, type ResetPasswordValues } from "@/schemas/auth-schema";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";
import { unwrap } from "@/utils/unwrap";

const ResetPassword = () => {
  const { token } = useSearch({ strict: false });
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const saving = usePendingAction();
  const [showPassword, setShowPassword] = useState(false);
  const { register, formState, handleSubmit } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: "" } });

  const handleSave = handleSubmit(({ password }) =>
    saving.run(async () => {
      login(isConnected ? unwrap(await authService.resetPassword(token ?? "", password)) : SAMPLE_USER);
      await navigate({ to: "/chat" });
    }),
  );

  return (
    <>
      <AuthHeading title="Set a new password" description="You will be signed in once it is saved." />
      <form onSubmit={handleSave} noValidate className="grid gap-4">
        <div className="grid gap-2">
          <label htmlFor="new-password" className="t-medium">New password</label>
          <PasswordInput id="new-password" label="New password" autoComplete="new-password" placeholder="8+ characters, letters and numbers" error={formState.errors.password?.message} shown={showPassword} onToggle={() => setShowPassword((value) => !value)} {...register("password")} />
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full justify-center" loading={saving.isPending}>Save password</Button>
      </form>
      <p className="t-sub text-center"><Link to="/sign-in" className="t-link">Back to sign in</Link></p>
    </>
  );
};

export default ResetPassword;
