import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button, Input } from "@cloudflare/kumo";

import { AuthHeading } from "@/components/shared/auth-heading";
import { PasswordInput } from "@/components/shared/password-input";

import { useRegister } from "./use-register";

const Register = () => {
  const { register, errors, handleSubmit, isSaving } = useRegister();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <AuthHeading title="Create your account" description="Ask questions about your insurance." />
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <Input label="Name" className="w-full" autoComplete="name" placeholder="Enter your name" error={errors.name?.message} {...register("name")} />
        <Input label="Email" type="email" className="w-full" autoComplete="email" placeholder="Enter your email address" error={errors.email?.message} {...register("email")} />
        <div className="grid gap-2">
          <label htmlFor="register-password" className="t-medium">Password</label>
          <PasswordInput id="register-password" label="Password" autoComplete="new-password" placeholder="8+ characters, letters and numbers" error={errors.password?.message} shown={showPassword} onToggle={() => setShowPassword((value) => !value)} {...register("password")} />
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full justify-center" loading={isSaving}>Create account</Button>
      </form>
      <p className="t-sub text-center">Have an account? <Link to="/sign-in" className="t-link">Sign in</Link></p>
    </>
  );
};

export default Register;
