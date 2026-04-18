"use client";
import { adelle } from "@/app/fonts";
import SignInForm from "@/components/auth/Login/SignInForm";
import React from "react";
import Image from "next/image";
import logomind from "/public/assets/icons/logomind.svg.svg";

function Login() {
  return (
    <div className="h-full flex flex-col w-full py-10">
      <div className="w-full flex flex-col items-center">
        {/* Logo */}
        <Image
          src={logomind}
          alt="Mind is Medicine logo"
          width={80}
          height={80}
          className="mb-4"
        />
        <h3
          className={`text-[30px] text-center text-darkGray ${adelle.variable} font-adelle font-semibold`}
        >
          Mind is Medicine
        </h3>
        <p className="text-center text-lightGray mt-2">
          Heal your mind, Heal your Body
        </p>
      </div>
      <div className="w-full mt-8 flex flex-col items-stretch gap-4">
        <SignInForm />
      </div>
    </div>
  );
}

export default Login;
