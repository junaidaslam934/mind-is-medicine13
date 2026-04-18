"use client"

import React, { useState, useEffect } from "react";
import { IAppUser } from "@/types/appUser";
import FirebaseUserService from "@/services/firebaseUserService";

interface UserDetailsInfoProps {
  userId: string;
}

export default function UserDetailsInfo({ userId }: UserDetailsInfoProps) {
  const [user, setUser] = useState<IAppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    const unsub = FirebaseUserService.subscribeByUid(userId, (u) => {
      setUser(u);
      setLoading(false);
      if (!u) setError('User not found');
    });
    return () => unsub();
  }, [userId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen pt-0 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading user details...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="w-full min-h-screen pt-0 px-4 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'User not found'}</p>
          <button 
            onClick={() => window.history.back()} 
            className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen pt-0 px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">User Details</h1>
        
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Username</label>
              <p className="text-base text-gray-900 font-medium">{user.username || 'N/A'}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
              <p className="text-base text-gray-900">{user.email}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Created At</label>
              <p className="text-base text-gray-900">{formatDate(user.createdAt)}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Updated At</label>
              <p className="text-base text-gray-900">{formatDate(user.updatedAt)}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Is Premium</label>
              <p className="text-base text-gray-900">{user.isPremium ? 'Yes' : 'No'}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Subscription Status</label>
              <p className="text-base text-gray-900">{user.userSubscriptionStatus || 'N/A'}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Notifications</label>
              <p className="text-base text-gray-900">{user.isNotificationAllowed ? 'Enabled' : 'Disabled'}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">UID</label>
              <p className="text-base text-gray-900 font-mono text-sm">{user.uid || 'N/A'}</p>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-500 mb-2">Profile Image</label>
              {user.profileImage ? (
                <img src={user.profileImage} alt="Profile" className="w-32 h-32 rounded-lg object-cover border border-gray-200" />
              ) : (
                <p className="text-base text-gray-500">No profile image</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
