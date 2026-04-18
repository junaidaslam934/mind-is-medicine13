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
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { successToast } from "@/lib/toasts";
import { errorToast } from "@/lib/toasts";
import { SignInFormSchema } from "@/utils/validations";
import Link from "next/link";
import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import { useRouter } from "next/navigation";
import { adelle, ceraProBold } from "@/app/fonts";
import { useUserStore } from "@/store/userStore";

export type ISignInFormSchema = z.infer<typeof SignInFormSchema>;

export default function SignInForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { setUser, setAuthToken } = useUserStore();
  const router = useRouter();

  const form = useForm<ISignInFormSchema>({
    resolver: zodResolver(SignInFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: z.infer<typeof SignInFormSchema>) {
    try {
      setIsLoading(true);
      // Accept any Gmail and non-empty password
      const email = data.email.trim().replace(",", ".");
      const password = data.password.trim();
      const isGmail = /@gmail\.com$/i.test(email);
      if (!isGmail || password.length === 0) {
        throw new Error("Invalid email or password");
      }
      const idToken = `admin-db-token-${Date.now()}`;

      // Persist token
      localStorage.setItem('authToken', idToken);
      setAuthToken(idToken);

      // Set cookie for middleware check
      const maxAgeSeconds = 60 * 60 * 24 * 7; // 7 days
      document.cookie = `accessToken=${idToken}; path=/; max-age=${maxAgeSeconds}`;

      // Populate minimal user profile
      setUser({
        _id: `user-${Date.now()}`,
        cognitoId: `user-${Date.now()}`,
        firstName: email.split('@')[0] || "User",
        lastName: "",
        email,
        role: "ADMIN",
        accountStatus: "ACTIVE",
        goal: null,
        currentWeight: null,
        currentWeightUnit: null,
        weightGoal: null,
        weightUnit: null,
        sizeUnit: "INCH",
        gender: "OTHER",
        height: null,
        heightUnit: null,
        dateOfBirth: null,
        advisorAssignDate: null,
        advisorDetails: null,
        targetCalories: null,
        suggestedCalories: null,
        targetProteins: null,
        suggestedProteins: null,
        targetCarbs: null,
        suggestedCarbs: null,
        targetFats: null,
        suggestedFats: null,
        targetFiber: null,
        suggestedFiber: null,
        mealsPerDay: 0,
        nutritionPlan: "MACRO_TRACKING",
        trainingLevel: "BEGINNER",
        restDays: [],
        isWalkTimer: false,
        stepDevice: null,
        activity: "SEDENTARY",
        tasksPreferences: [],
        fcmTokens: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        __v: 0,
      });

      successToast("Logged in successfully", "Success");
      router.replace("/user-management");
    } catch (error: any) {
      console.error("Login error:", error);
      errorToast(error?.message || "Failed to sign in. Check credentials.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // Prevent going back to the previous page
    window.history.pushState(null, "", window.location.href);
    window.onpopstate = () => {
      window.history.go(1);
    };
  }, []);

  return (
    <>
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
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="!mt-4 space-y-1">
                <FormControl>
                  <PasswordInput
                    placeholder="Enter your password"
                    className="auth_input"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <span className="text-right">
            <Link href="/forget-password">
              <p
                className={`text-[13px] font-semibold mt-2 text-darkGray`}
              >
                Forgot Password?
              </p>
            </Link>
          </span>
          <Button
            disabled={isLoading}
            className="w-full text-[13px] font-semibold text-white hover:opacity-90 rounded-[10px] py-6 !mt-8 bg-gradient-to-r from-theme-primary to-theme-secondary shadow-md hover:shadow-lg transition-all duration-300"
            type="submit"
          >
            {isLoading ? <Loader width="w-4" height="h-4" /> : "Login"}
          </Button>
        </form>
      </Form>
    </>
  );
}

