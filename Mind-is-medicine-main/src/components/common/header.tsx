"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { useUserStore } from "@/store/userStore";
import { adelle } from "@/app/fonts";
import logomind from "/public/assets/icons/logomind.svg.svg";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, Settings, User, ChevronDown, Lock } from "lucide-react";
import AuthService from "@/services/authService";

interface HeaderProps {
  className?: string;
}

function Header({ className = "" }: HeaderProps) {
  const { user, logout } = useUserStore();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      
      // Try normal logout first
      await AuthService.logoutAndRedirect();
      
    } catch (error) {
      console.error("Logout failed:", error);
      
      // If normal logout fails, try force logout
      try {
        await AuthService.forceLogout();
      } catch (forceError) {
        console.error("Force logout failed:", forceError);
        
        // Last resort: direct redirect
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getUserInitials = () => {
    if (!user) return "U";
    const firstName = user.firstName || "";
    const lastName = user.lastName || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "U";
  };

  const getUserDisplayName = () => {
    if (!user) return "User";
    return `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "User";
  };
  
  return (
    <header
      className={`bg-white border-b border-gray-200 mb-4 px-5 py-3 ${className}`}
    >
      <div className="flex items-center justify-between w-full">
        {/* Left side - Logo and brand */}
        <div className="flex items-center gap-3 md:gap-4">
          <Image
            src={logomind}
            alt="Mind is Medicine logo"
            width={44}
            height={44}
            className="w-10 h-10 md:w-12 md:h-12"
            priority
          />

          <div className="flex flex-col leading-tight">
            <span className={`text-xl md:text-2xl font-semibold text-gray-900 ${adelle.variable} font-adelle`}>
              Mind is Medicine
            </span>
            <span className="text-xs md:text-sm text-gray-500">
              Heal your mind, Heal your body
            </span>
          </div>
        </div>

        {/* Right side - User menu */}
        {user && (
          <div className="flex items-center gap-4">
            {/* User role badge */}
            {user.role === "ADMIN" && (
              <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded-full">
                Admin
              </span>
            )}
            
            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-auto p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-indigo-500 text-white text-sm font-semibold">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:flex flex-col items-start">
                    <span className="text-sm font-medium text-gray-900">
                      {getUserDisplayName()}
                    </span>
                    <span className="text-xs text-gray-500">
                      {user.email}
                    </span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </Button>
              </DropdownMenuTrigger>
              
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {getUserDisplayName()}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem asChild>
                  <Link href="/user-management" className="flex items-center">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                
                <DropdownMenuItem asChild>
                  <Link href="/change-password" className="flex items-center">
                    <Lock className="mr-2 h-4 w-4" />
                    <span>Change Password</span>
                  </Link>
                </DropdownMenuItem>
                
                {user.role === "ADMIN" && (
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Admin Settings</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem 
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="text-red-600 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;