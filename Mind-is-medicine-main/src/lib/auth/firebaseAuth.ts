import { auth, db } from "@/lib/firebase";
import { EmailAuthProvider, reauthenticateWithCredential, sendPasswordResetEmail, signInWithEmailAndPassword, updatePassword, User } from "firebase/auth";
import { get, ref, set } from "firebase/database";

export async function signInWithEmail(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const idToken = await cred.user.getIdToken();
  return { user: cred.user, idToken };
}

export async function sendResetEmail(email: string) {
  // Check if this is an admin email from database
  const isAdmin = await isAdminEmail(email);
  if (isAdmin) {
    // For admin, we'll simulate sending a reset email
    // In a real app, you might want to handle this differently
    return Promise.resolve();
  }

  const actionCodeSettings = {
    url: (typeof window !== "undefined" ? window.location.origin : "") + "/reset-password",
    handleCodeInApp: true,
  };
  try {
    return await sendPasswordResetEmail(auth, email, actionCodeSettings);
  } catch (err: any) {
    const code = err?.code || "";
    // If the continue URL isn't authorized or missing, retry without custom settings
    if (code === "auth/invalid-continue-uri" || code === "auth/missing-continue-uri") {
      return sendPasswordResetEmail(auth, email);
    }
    throw err;
  }
}

export async function changePassword(user: User, currentPassword: string, newPassword: string) {
  const credential = EmailAuthProvider.credential(user.email || "", currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function isAdminEmail(email: string): Promise<boolean> {
  const snap = await get(ref(db, 'Admin'));
  if (!snap.exists()) return false;
  const data = snap.val();
  const target = (email || '').trim().toLowerCase();
  // Expecting Admin to be a collection of records with a `mail` field
  if (Array.isArray(data)) {
    return data.some((item: any) => (
      ((item?.mail || item?.email || item?.username || '') as string).trim().toLowerCase() === target
    ));
  }
  if (typeof data === 'object') {
    return Object.values<any>(data).some((item: any) => (
      ((item?.mail || item?.email || item?.username || '') as string).trim().toLowerCase() === target
    ));
  }
  return false;
}

// Fallback: Validate credentials directly from Realtime DB Admin table
// WARNING: This is less secure than Firebase Auth and should be used only if needed.
export async function validateAdminDbLogin(email: string, password: string): Promise<{ ok: boolean; adminId?: string; username?: string; errorCode?: string; }>{
  let snap;
  try {
    snap = await get(ref(db, 'Admin'));
  } catch (e: any) {
    return { ok: false, errorCode: e?.code || 'db/unknown' };
  }
  if (!snap.exists()) return { ok: false };
  const data = snap.val();
  const targetEmail = (email || '').trim().toLowerCase();
  const targetPassword = (password || '').trim();

  const matchInRecord = (record: any) => {
    const u = ((record?.username || record?.email || record?.mail || '') as string).trim().toLowerCase();
    const p = ((record?.password || '') as string).trim();
    return u === targetEmail && p === targetPassword;
  };

  if (Array.isArray(data)) {
    const found = data.find((item: any) => matchInRecord(item));
    return found ? { ok: true, username: found?.username || found?.email || found?.mail } : { ok: false };
  }
  if (typeof data === 'object') {
    for (const [key, value] of Object.entries<any>(data)) {
      if (matchInRecord(value)) {
        return { ok: true, adminId: key, username: value?.username || value?.email || value?.mail };
      }
    }
  }
  return { ok: false };
}

// Generate a password reset token for admin
export async function generateAdminResetToken(email: string): Promise<string> {
  const token = `reset-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  // In a real app, you'd store this token in the database with an expiration
  // For now, we'll just return the token
  return token;
}

// Validate admin reset token and update password
export async function resetAdminPassword(token: string, newPassword: string, email: string): Promise<boolean> {
  try {
    // In a real app, you'd validate the token from the database first
    // For this demo, we'll skip token validation and update the password directly
    
    const snap = await get(ref(db, 'Admin'));
    if (!snap.exists()) return false;
    
    const data = snap.val();
    const targetEmail = (email || '').trim().toLowerCase();
    
    // Find the admin record and update password
    if (Array.isArray(data)) {
      const adminIndex = data.findIndex((item: any) => 
        ((item?.username || item?.email || item?.mail || '') as string).trim().toLowerCase() === targetEmail
      );
      if (adminIndex !== -1) {
        // Update password in the array
        await set(ref(db, `Admin/${adminIndex}/password`), newPassword);
        await set(ref(db, `Admin/${adminIndex}/updatedAt`), new Date().toISOString());
        return true;
      }
    } else if (typeof data === 'object') {
      for (const [key, value] of Object.entries<any>(data)) {
        const adminEmail = ((value?.username || value?.email || value?.mail || '') as string).trim().toLowerCase();
        if (adminEmail === targetEmail) {
          // Update password in the object
          await set(ref(db, `Admin/${key}/password`), newPassword);
          await set(ref(db, `Admin/${key}/updatedAt`), new Date().toISOString());
          return true;
        }
      }
    }
    
    return false;
  } catch (error) {
    console.error("Error updating admin password:", error);
    return false;
  }
}

