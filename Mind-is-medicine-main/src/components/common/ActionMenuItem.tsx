"use client";

import React from "react";

interface ActionMenuItemProps {
  label: string;
  onClick?: () => void;
  tone?: "default" | "danger" | "success";
  className?: string;
}

export default function ActionMenuItem({ label, onClick, tone = "default", className = "" }: ActionMenuItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full px-4 py-3 text-left text-sm flex items-center justify-start gap-2 ${
        tone === "danger"
          ? "text-red-600 hover:bg-red-50"
          : tone === "success"
          ? "text-green-600 hover:bg-green-50"
          : "text-gray-800 hover:bg-gray-50"
      } ${className}`}
    >
      {label}
    </button>
  );
}














