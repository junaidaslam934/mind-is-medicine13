import { db } from "@/lib/firebase";
import { ref, set } from "firebase/database";

// Script to initialize admin data in Firebase Realtime Database
export async function initializeAdminData() {
  try {
    const adminData = {
      email: "adminmim@gmail.com",
      password: "password", // In production, this should be hashed
      username: "Admin",
      role: "ADMIN",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await set(ref(db, 'Admin/admin1'), adminData);
    console.log("Admin data initialized successfully");
    return true;
  } catch (error) {
    console.error("Error initializing admin data:", error);
    return false;
  }
}

// Run this function to set up the admin in your database
// You can call this from a component or run it once manually