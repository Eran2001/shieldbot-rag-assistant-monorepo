import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { Button, Input } from "@cloudflare/kumo";

import { AuthHeading } from "@/components/shared/auth-heading";

import { isConnected } from "@/config/api";
import { usePendingAction } from "@/hooks/use-pending-action";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/schemas/auth-schema";
import { authService } from "@/services/auth-service";

const ForgotPassword = () => {
  const saving = usePendingAction();
  const [isSent, setSent] = useState(false);
  const { register, formState, handleSubmit } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  const handleSend = handleSubmit(({ email }) =>
    saving.run(async () => {
      if (isConnected) await authService.forgotPassword(email);
      setSent(true);
    }),
  );

  return (
    <>
      {/* The same words whether or not the account exists. */}
      <AuthHeading title="Reset your password" description={isSent ? "If that email has an account, a link is on its way." : "We will email you a link."} />
      {!isSent && (
        <form onSubmit={handleSend} noValidate className="grid gap-4">
          <Input label="Email" type="email" className="w-full" autoComplete="email" placeholder="Enter your email address" error={formState.errors.email?.message} {...register("email")} />
          <Button type="submit" variant="primary" size="lg" className="w-full justify-center" loading={saving.isPending}>Send the link</Button>
        </form>
      )}
      <p className="t-sub text-center"><Link to="/sign-in" className="t-link">Back to sign in</Link></p>
    </>
  );
};

export default ForgotPassword;
