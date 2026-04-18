// Firebase configuration helper for Vercel deployment
export const getFirebaseConfig = () => {
  // Check if we're in a browser environment
  if (typeof window === 'undefined') {
    return null;
  }

  const config = {
    apiKey: "AIzaSyBDWNvpx0bD_FHmCMwWAK-yZ0JICBMq-Aw",
    authDomain: "mind-is-medicine-a3cd0.firebaseapp.com",
    databaseURL: "https://mind-is-medicine-a3cd0-default-rtdb.firebaseio.com",
    projectId: "mind-is-medicine-a3cd0",
    storageBucket: "mind-is-medicine-a3cd0.appspot.com",
    messagingSenderId: "706410715985",
    appId: "1:706410715985:web:2309e7c2d69621e8481170",
    measurementId: "G-C2YEZBELKW",
  };

  return config;
};

// Helper to get current domain for Firebase Auth
export const getCurrentDomain = () => {
  if (typeof window === 'undefined') {
    return 'localhost:3000';
  }
  
  return window.location.host;
};

// Helper to check if we're in production
export const isProduction = () => {
  return process.env.NODE_ENV === 'production';
};

// Helper to get the correct redirect URL
export const getRedirectUrl = (path: string = '/') => {
  if (typeof window === 'undefined') {
    return `http://localhost:3000${path}`;
  }
  
  const protocol = window.location.protocol;
  const host = window.location.host;
  return `${protocol}//${host}${path}`;
};