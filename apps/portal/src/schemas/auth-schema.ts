import { z } from "zod";

const email = z.string().trim().min(1, "Email is required").pipe(z.email("Enter a valid email address"));

/* The same limits as the API. */
const newPassword = z
  .string()
  .min(8, "Use at least 8 characters, with letters and numbers")
  .max(200, "Password is too long")
  .refine((value) => /\p{L}/u.test(value) && /\p{Nd}/u.test(value), "Use at least 8 characters, with letters and numbers");

export const loginSchema = z.object({ email, password: z.string().min(1, "Password is required") });

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120, "Name is too long"),
  email,
  password: newPassword,
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({ password: newPassword });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
