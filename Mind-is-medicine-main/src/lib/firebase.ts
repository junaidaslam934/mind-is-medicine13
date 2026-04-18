import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getDatabase, connectDatabaseEmulator } from "firebase/database";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBDWNvpx0bD_FHmCMwWAK-yZ0JICBMq-Aw",
  authDomain: "mind-is-medicine-a3cd0.firebaseapp.com",
  databaseURL: "https://mind-is-medicine-a3cd0-default-rtdb.firebaseio.com",
  projectId: "mind-is-medicine-a3cd0",
  storageBucket: "mind-is-medicine-a3cd0.appspot.com",
  messagingSenderId: "706410715985",
  appId: "1:706410715985:web:2309e7c2d69621e8481170",
  measurementId: "G-C2YEZBELKW",
};

// Initialize Firebase
let app;
try {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  console.log("✅ Firebase initialized successfully");
} catch (error) {
  console.error("❌ Firebase initialization error:", error);
  throw error;
}

// Initialize services
export const auth = getAuth(app);
export const db = getDatabase(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);

// Configure auth for better Vercel compatibility
if (typeof window !== 'undefined') {
  // Set auth language to user's preferred language
  auth.languageCode = 'en';
  
  // Configure auth settings for better reliability
  auth.settings.appVerificationDisabledForTesting = false;
  
  console.log("🔧 Firebase Auth configured for browser environment");
}

// Log current environment
console.log("🌍 Environment:", {
  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',
  domain: typeof window !== 'undefined' ? window.location.host : 'server-side'
});












