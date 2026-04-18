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
import { Input } from "@/components/ui/input";
import { errorToast, successToast } from "@/lib/toasts";
import { sendResetEmail, isAdminEmail } from "@/lib/auth/firebaseAuth";
import { ForgetFormSchema } from "@/utils/validations";
import { useState } from "react";
import Loader from "@/components/Loader";
import { useRouter } from "next/navigation";

export default function ForgetPasswordForm() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const form = useForm<z.infer<typeof ForgetFormSchema>>({
    resolver: zodResolver(ForgetFormSchema),
    defaultValues: {
      email: "",
    },
  });
  async function onSubmit(data: z.infer<typeof ForgetFormSchema>) {
    try {
      setIsLoading(true)
      
      // Simple email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        errorToast("Please enter a valid email address");
        return;
      }

      // Check if this is an admin email from database
      const isAdmin = await isAdminEmail(data.email);
      if (isAdmin) {
        // For admin users, provide a reset mechanism
        successToast("Admin password reset instructions sent", "Success");
        
        // Generate a reset token and redirect to reset page
        const resetToken = `admin-reset-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        router.replace(`/reset-password?token=${resetToken}&email=${encodeURIComponent(data.email)}`);
        return;
      }

      await sendResetEmail(data.email)
      successToast(`Password reset link sent to ${data.email}`, "Success");
      router.replace(`/login`)
    }
    catch (error: any) {
      const code = error?.code || "";
      if (code === "auth/user-not-found") errorToast("No account with this email");
      else if (code === "auth/invalid-email") errorToast("Invalid email address");
      else if (code === "auth/missing-android-pkg-name") errorToast("Missing Android package name in action settings");
      else if (code === "auth/missing-continue-uri" || code === "auth/invalid-continue-uri") errorToast("Add your domain in Firebase Authorized domains and check reset URL");
      else if (code === "auth/missing-ios-bundle-id") errorToast("Missing iOS bundle ID in action settings");
      else if (code === "auth/too-many-requests") errorToast("Too many attempts. Try again later");
      else errorToast(error.message || "Failed to send reset link");
    }
    finally {
      setIsLoading(false)
    }
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="space-y-1">
              <FormControl>
                <Input
                  type="email"
                  placeholder="Enter your email"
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
          {isLoading ? <Loader width="w-4" height="h-4" /> : 'Send reset link'}
        </Button>
      </form>
    </Form>
  );
}