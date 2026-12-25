import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button, Input } from "@cloudflare/kumo";

import { AuthHeading } from "@/components/shared/auth-heading";
import { PasswordInput } from "@/components/shared/password-input";

import { useSignIn } from "./use-sign-in";

const Login = () => {
  const { register, errors, handleSubmit, isSigningIn } = useSignIn();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <AuthHeading title="Welcome back" description="Sign in to continue." />
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <Input label="Email" type="email" className="w-full" autoComplete="email" placeholder="Enter your email address" error={errors.email?.message} {...register("email")} />
        <div className="grid gap-2">
          <div className="flex justify-between gap-2">
            <label htmlFor="login-password" className="t-medium">Password</label>
            <Link to="/forgot-password" className="t-link">Forgot it?</Link>
          </div>
          <PasswordInput id="login-password" label="Password" autoComplete="current-password" placeholder="Enter your password" error={errors.password?.message} shown={showPassword} onToggle={() => setShowPassword((value) => !value)} {...register("password")} />
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full justify-center" loading={isSigningIn}>Sign in</Button>
      </form>
      <p className="t-sub text-center">New here? <Link to="/register" className="t-link">Create an account</Link></p>
    </>
  );
};

export default Login;
