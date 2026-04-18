# 🔧 FIX: Video/Audio Upload Issue

## Problem Identified ✅
Your Firebase Storage rules require authentication:
```javascript
allow read, write: if request.auth != null;  // ❌ Blocks uploads if not logged in
```

## Solution: Choose ONE of these options

---

## ✅ OPTION 1: Update Firebase Storage Rules (RECOMMENDED)

This allows uploads to the daily-routine folder without requiring authentication.

### Steps:
1. Go to https://console.firebase.google.com
2. Select project: **mind-is-medicine-a3cd0**
3. Click **Storage** in left menu
4. Click **Rules** tab
5. **Replace** the current rules with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Allow everyone to read all files
    match /{allPaths=**} {
      allow read: if true;
    }
    
    // Allow uploads to daily-routine folder (no auth required)
    match /daily-routine/{routineType}/{fileName} {
      allow write: if request.resource.size < 100 * 1024 * 1024  // 100MB limit
                   && (request.resource.contentType.matches('video/.*') 
                   || request.resource.contentType.matches('audio/.*'));
      allow delete: if true;
    }
    
    // Keep existing folders with auth requirement
    match /profileImages/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
    
    match /profiles/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
    
    match /uploads/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
    
    match /AppOtherData/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
    
    match /Icons/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

6. Click **Publish**
7. **Test the upload again** - it should work now!

---

## ✅ OPTION 2: Ensure User is Logged In

If you want to keep authentication requirement, make sure you're logged in before uploading.

### The code has been updated to:
- Check if user is authenticated before upload
- Show error message if not logged in
- Log authentication status to console

### To test:
1. Make sure you're **logged in** to the app
2. Open browser console (F12)
3. Try to upload - you should see: `Current user: [user-id]`
4. If you see `Current user: Not authenticated`, you need to log in first

---

## 🧪 Testing Steps

After applying the fix:

1. **Open your app**
2. **Go to Morning Routine page**
3. **Click "Add New Session"**
4. **Select "Video File" or "Audio File"**
5. **Choose a file** (max 100MB)
6. **Fill in other fields**
7. **Click "Save Session"**

### What to expect:
- Console logs showing upload progress
- "Media file uploaded successfully!" toast
- "Morning session added successfully!" toast
- File appears in Firebase Storage under `daily-routine/morning/`
- Session appears in list with video/audio player

### If it still doesn't work:
1. Open browser console (F12)
2. Look for error messages
3. Check if you see:
   - `Current user: Not authenticated` → You need to log in
   - `storage/unauthorized` → Storage rules still blocking
   - Other errors → Share the error message

---

## 📊 Verify Upload in Firebase Console

After successful upload, check:

1. **Storage** → Files → Should see folder structure:
   ```
   daily-routine/
     └── morning/
         └── 2025-11-06T12-30-45-123Z.mp4
   ```

2. **Firestore** → `dailyroutine` collection → Document should have:
   ```json
   {
     "title": "Morning Meditation",
     "Media": "video.mp4",
     "MediaType": "Video",
     "mediaurl": "https://firebasestorage.googleapis.com/...",
     "Type": "morning",
     ...
   }
   ```

---

## 🎯 Quick Fix (If Urgent)

For immediate testing, use this simple rule (allows all uploads):

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;  // ⚠️ TEMPORARY - allows anyone to upload
    }
  }
}
```

**WARNING:** This is insecure for production. Use Option 1 rules for production.

---

## ✅ Summary

**Root Cause:** Storage rules require authentication  
**Solution:** Update rules to allow uploads to daily-routine folder  
**Code Updated:** Added authentication checks and better error messages  
**Next Step:** Apply Option 1 rules in Firebase Console and test  

The upload functionality is working correctly in the code. Once you update the Storage rules, uploads will work immediately! 🚀
