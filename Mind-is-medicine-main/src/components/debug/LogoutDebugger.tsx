"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import AuthService from "@/services/authService";
import { useUserStore } from "@/store/userStore";

export default function LogoutDebugger() {
  const [logs, setLogs] = useState<string[]>([]);
  const { user, isAuthenticated } = useUserStore();
  
  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log(message);
  };
  
  const testNormalLogout = async () => {
    addLog("🧪 Testing normal logout...");
    try {
      await AuthService.logoutAndRedirect();
      addLog("✅ Normal logout completed");
    } catch (error) {
      addLog(`❌ Normal logout failed: ${error}`);
    }
  };
  
  const testForceLogout = async () => {
    addLog("🧪 Testing force logout...");
    try {
      await AuthService.forceLogout();
      addLog("✅ Force logout completed");
    } catch (error) {
      addLog(`❌ Force logout failed: ${error}`);
    }
  };
  
  const checkAuthState = () => {
    addLog("🔍 Checking auth state...");
    addLog(`User exists: ${!!user}`);
    addLog(`Is authenticated: ${isAuthenticated}`);
    addLog(`Current URL: ${window.location.href}`);
    
    // Check cookies
    const cookies = document.cookie.split(';').map(c => c.trim());
    addLog(`Cookies: ${cookies.length > 0 ? cookies.join(', ') : 'None'}`);
    
    // Check localStorage
    const localStorageKeys = Object.keys(localStorage);
    addLog(`LocalStorage keys: ${localStorageKeys.length > 0 ? localStorageKeys.join(', ') : 'None'}`);
  };
  
  const clearLogs = () => {
    setLogs([]);
  };
  
  // Only show in development or if user is admin
  if (process.env.NODE_ENV === 'production' && user?.role !== 'ADMIN') {
    return null;
  }
  
  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-red-500 rounded-lg p-4 max-w-md shadow-lg z-50">
      <h3 className="text-lg font-bold text-red-600 mb-3">🐛 Logout Debugger</h3>
      
      <div className="space-y-2 mb-4">
        <Button onClick={checkAuthState} variant="outline" size="sm" className="w-full">
          Check Auth State
        </Button>
        <Button onClick={testNormalLogout} variant="outline" size="sm" className="w-full">
          Test Normal Logout
        </Button>
        <Button onClick={testForceLogout} variant="outline" size="sm" className="w-full">
          Test Force Logout
        </Button>
        <Button onClick={clearLogs} variant="outline" size="sm" className="w-full">
          Clear Logs
        </Button>
      </div>
      
      <div className="bg-gray-100 p-2 rounded text-xs max-h-40 overflow-y-auto">
        {logs.length === 0 ? (
          <p className="text-gray-500">No logs yet...</p>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="mb-1">
              {log}
            </div>
          ))
        )}
      </div>
    </div>
  );
}