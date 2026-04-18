"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { errorToast, successToast } from "@/lib/toasts";
import { resetAdminPassword } from "@/lib/auth/firebaseAuth";
import { useState, useEffect } from "react";
import Loader from "@/components/Loader";
import { useRouter, useSearchParams } from "next/navigation";

const ResetPasswordSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function ResetPasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const form = useForm<z.infer<typeof ResetPasswordSchema>>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (!token || !email) {
      errorToast("Invalid reset link");
      router.replace("/login");
    }
  }, [token, email, router]);

  async function onSubmit(data: z.infer<typeof ResetPasswordSchema>) {
    if (!token || !email) {
      errorToast("Invalid reset link");
      return;
    }

    try {
      setIsLoading(true);
      
      const success = await resetAdminPassword(token, data.password, email);
      
      if (success) {
        successToast("Password reset successfully", "Success");
        router.replace("/login");
      } else {
        errorToast("Failed to reset password. Please try again.");
      }
    } catch (error: any) {
      console.error("Reset password error:", error);
      errorToast("Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  if (!token || !email) {
    return null;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="space-y-1">
              <FormControl>
                <PasswordInput
                  placeholder="Enter new password"
                  className="auth_input"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem className="space-y-1">
              <FormControl>
                <PasswordInput
                  placeholder="Confirm new password"
                  className="auth_input"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button 
          disabled={isLoading} 
          className="w-full rounded-[5px] font-semibold py-6 text-white hover:opacity-90 !mt-8 bg-gradient-to-r from-theme-primary to-theme-secondary shadow-md hover:shadow-lg transition-all duration-300" 
          type="submit"
        >
          {isLoading ? <Loader width="w-4" height="h-4" /> : 'Reset Password'}
        </Button>
      </form>
    </Form>
  );
}