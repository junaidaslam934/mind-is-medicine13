"use client";

import React, { useEffect, useState } from "react";
import { Input } from "../ui/input";
import { useRouter } from "next/navigation";
import { IAppUser } from "@/types/appUser";
import FirebaseUserService from "@/services/firebaseUserService";

interface EditPersonalInfoUserProps {
  userId: string;
}

export default function EditPersonalInfoUser({ userId }: EditPersonalInfoUserProps) {
  const [user, setUser] = useState<IAppUser | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const subscriptionOptions = ["SUBSCRIBED", "UNSUBSCRIBED", "PENDING"];

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const { success, data } = await FirebaseUserService.getByUid(userId);
        if (success && data) {
          setUser(data);
          setSubscriptionStatus(data.userSubscriptionStatus || "");
        } else {
          setUser(null);
        }
      } catch (e) {
        console.error('Failed to load user', e);
      } finally {
        setLoading(false);
      }
    };
    
    if (userId) {
      fetchUser();
    }
  }, [userId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !user) return;
    
    try {
      setIsSubmitting(true);
      
      // Update subscription status if it changed
      if (subscriptionStatus && subscriptionStatus !== user.userSubscriptionStatus) {
        await FirebaseUserService.updateSubscriptionStatus(userId, subscriptionStatus);
      }
      
      router.back();
    } catch (err) {
      console.error("Failed to update user", err);
      alert("Failed to update user subscription status");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-700">User not found</div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white w-full">
      <div className="font-semibold text-xl text-gray-900 mb-1">Edit User Information</div>
      <div className="text-sm text-gray-500 mb-6">Joined on {formatDate(user.createdAt)}</div>
      <hr className="mb-6" />
      
      <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
        {/* Username - Read Only */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
          <Input
            type="text"
            className="w-full rounded border border-gray-200 px-4 py-2 text-base text-gray-900 bg-gray-50"
            value={user.username || ""}
            readOnly
          />
        </div>

        {/* Email - Read Only */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <Input
            type="email"
            className="w-full rounded border border-gray-200 px-4 py-2 text-base text-gray-900 bg-gray-50"
            value={user.email}
            readOnly
          />
        </div>

        {/* Is Premium - Read Only */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Premium Status</label>
          <Input
            type="text"
            className="w-full rounded border border-gray-200 px-4 py-2 text-base text-gray-900 bg-gray-50"
            value={user.isPremium ? "Premium" : "Standard"}
            readOnly
          />
        </div>

        {/* Notifications Allowed - Read Only */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Notifications</label>
          <Input
            type="text"
            className="w-full rounded border border-gray-200 px-4 py-2 text-base text-gray-900 bg-gray-50"
            value={user.isNotificationAllowed ? "Enabled" : "Disabled"}
            readOnly
          />
        </div>

        {/* Created At - Read Only */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Created At</label>
          <Input
            type="text"
            className="w-full rounded border border-gray-200 px-4 py-2 text-base text-gray-900 bg-gray-50"
            value={formatDate(user.createdAt)}
            readOnly
          />
        </div>

        {/* Updated At - Read Only */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Updated At</label>
          <Input
            type="text"
            className="w-full rounded border border-gray-200 px-4 py-2 text-base text-gray-900 bg-gray-50"
            value={formatDate(user.updatedAt)}
            readOnly
          />
        </div>

        {/* Subscription Status - Editable */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Subscription Status</label>
          <div className="relative">
            <button
              type="button"
              className="w-full rounded border border-gray-300 px-4 py-2 text-base text-gray-900 bg-white flex justify-between items-center hover:border-gray-400 transition-colors"
              onClick={() => setShowDropdown(v => !v)}
            >
              {subscriptionStatus || 'Select status'}
              <svg 
                className={`ml-2 w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showDropdown && (
              <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded shadow-lg z-10">
                {subscriptionOptions.map((option) => (
                  <div
                    key={option}
                    className={`px-4 py-2 cursor-pointer hover:bg-gray-50 first:rounded-t last:rounded-b ${
                      option === subscriptionStatus ? 'bg-blue-50 font-semibold' : ''
                    }`}
                    onClick={() => {
                      setSubscriptionStatus(option);
                      setShowDropdown(false);
                    }}
                  >
                    {option}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Account Status - not applicable for app users in this view */}

        {/* Actions */}
        <div className="flex items-center gap-3 mt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-1/2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg py-3 text-base font-semibold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-1/2 rounded-lg py-3 text-base font-semibold text-white transition ${isSubmitting ? 'opacity-70 cursor-not-allowed bg-gray-400' : 'bg-gradient-to-r from-theme-primary to-theme-secondary hover:opacity-90'}`}
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}