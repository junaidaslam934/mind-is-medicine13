import { Button } from "@/components/ui/button";
import Link from "next/link";
import React from "react";
import ResetPasswordForm from "./ResetPasswordForm";

export default function ResetPassword() {
  return (
    <div className="h-full flex flex-col items-center justify-center py-5">
      <div className="w-full">
        <h1 className="font-adelle md:text-[40px] text-[20px] font-semibold text-darkGray text-center">
          Reset Password
        </h1>
        <p className="text-sm text-[#637381] mt-5 text-center">
          Enter your new passcode
        </p>
      </div>
      <div className="w-full mt-10 flex flex-col items-stretch gap-4">
        <ResetPasswordForm />
        <p className="text-center text-darkGray text-sm font-normal">
          <Button className="p-0 underline text-darkGray" asChild>
            <Link className="text-base font-semibold" href={"/login"}>
              Back to Login
            </Link>
          </Button>
        </p>
      </div>
    </div>
  );
}