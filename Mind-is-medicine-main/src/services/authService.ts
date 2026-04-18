import { signOut, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useUserStore } from "@/store/userStore";

export class AuthService {
  /**
   * Comprehensive logout function that works on both localhost and Vercel
   */
  static async logout(): Promise<void> {
    try {
      // Step 1: Sign out from Firebase Auth
      try {
        await signOut(auth);
      } catch (firebaseError) {
        console.warn("Firebase signOut failed, continuing with cleanup:", firebaseError);
      }
      
      // Step 2: Clear user store (Zustand)
      try {
        const { logout } = useUserStore.getState();
        logout();
      } catch (storeError) {
        console.warn("Store cleanup failed:", storeError);
      }
      
      // Step 3: Clear all browser storage
      if (typeof window !== 'undefined') {
        try {
          // Clear localStorage
          localStorage.clear();
          
          // Clear sessionStorage
          sessionStorage.clear();
          
          // Clear specific keys that might persist
          const keysToRemove = [
            'user-storage',
            'firebase:authUser:AIzaSyBDWNvpx0bD_FHmCMwWAK-yZ0JICBMq-Aw:[DEFAULT]',
            'firebase:host:mind-is-medicine-a3cd0-default-rtdb.firebaseio.com',
            'firebase:previous_websocket_failure'
          ];
          
          keysToRemove.forEach(key => {
            try {
              localStorage.removeItem(key);
              sessionStorage.removeItem(key);
            } catch (e) {
              // Ignore individual key removal errors
            }
          });
          
        } catch (storageError) {
          console.warn("Storage cleanup failed:", storageError);
        }
      }
      
      // Step 4: Clear ALL cookies (especially accessToken for middleware)
      if (typeof document !== 'undefined') {
        try {
          // Get all cookies and clear them
          const cookies = document.cookie.split(";");
          
          cookies.forEach((cookie) => {
            const eqPos = cookie.indexOf("=");
            const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
            
            if (name) {
              // Clear cookie for current domain
              document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
              document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
              
              // For Vercel domains, also clear with .vercel.app domain
              if (window.location.hostname.includes('vercel.app')) {
                const baseDomain = window.location.hostname.split('.').slice(-2).join('.');
                document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${baseDomain}`;
              }
            }
          });
          
        } catch (cookieError) {
          console.warn("Cookie cleanup failed:", cookieError);
        }
      }
      
      // Step 5: Call logout API to clear server-side session (if exists)
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });
      } catch (apiError) {
        // Silent fail - API might not exist
      }
      
    } catch (error) {
      console.error("Logout process failed:", error);
      throw error;
    }
  }
  
  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    try {
      const { isAuthenticated, user } = useUserStore.getState();
      const firebaseUser = auth.currentUser;
      
      return isAuthenticated && !!user && !!firebaseUser;
    } catch (error) {
      console.error("Error checking authentication status:", error);
      return false;
    }
  }
  
  /**
   * Get current user
   */
  static getCurrentUser(): User | null {
    return auth.currentUser;
  }
  
  /**
   * Force redirect to login page
   */
  static redirectToLogin(): void {
    if (typeof window !== 'undefined') {
      // Use replace to prevent back button issues
      window.location.replace('/login');
    }
  }
  
  /**
   * Enhanced logout with redirect - specifically for Vercel production
   */
  static async logoutAndRedirect(): Promise<void> {
    try {
      // Step 1: Perform comprehensive logout
      await this.logout();
      
      // Step 2: Force hard redirect (works better on Vercel)
      if (typeof window !== 'undefined') {
        // Use window.location.href for hard redirect
        window.location.href = '/login';
        
        // Backup: also try replace in case href doesn't work
        setTimeout(() => {
          window.location.replace('/login');
        }, 500);
        
        // Final backup: reload the page to login
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
      
    } catch (error) {
      console.error("Logout and redirect failed:", error);
      
      // Force redirect even if logout fails
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  }
  
  /**
   * Alternative logout method specifically for Vercel production issues
   */
  static async forceLogout(): Promise<void> {
    try {
      // Clear everything aggressively
      if (typeof window !== 'undefined') {
        // Clear all storage
        localStorage.clear();
        sessionStorage.clear();
        
        // Clear all cookies aggressively
        document.cookie.split(";").forEach((c) => {
          const eqPos = c.indexOf("=");
          const name = eqPos > -1 ? c.substr(0, eqPos).trim() : c.trim();
          if (name) {
            // Multiple attempts to clear cookies
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${window.location.hostname}`;
          }
        });
        
        // Clear Zustand store
        const { logout } = useUserStore.getState();
        logout();
        
        // Hard redirect
        window.location.href = '/login';
      }
    } catch (error) {
      console.error("Force logout error:", error);
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  }
}

export default AuthService;