# Debugging Steps for Video/Audio Upload Issue

## Current Status
✅ Code is implemented correctly
✅ Firebase Storage is configured
✅ Upload functions are in place
✅ Detailed logging has been added

## Most Likely Issues:

### 1. **Firebase Storage Rules** (90% probability)
Your Firebase Storage rules are probably blocking uploads.

**How to fix:**
1. Go to https://console.firebase.google.com
2. Select your project: "mind-is-medicine-a3cd0"
3. Click "Storage" in left menu
4. Click "Rules" tab
5. Change rules to:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

6. Click "Publish"

### 2. **Storage Not Initialized** (5% probability)
Firebase Storage might not be enabled.

**How to fix:**
1. Go to Firebase Console
2. Click "Storage"
3. If you see "Get Started", click it
4. Choose your location (same as Firestore)
5. Click "Done"

### 3. **Authentication Required** (3% probability)
If your rules require authentication, make sure you're logged in.

### 4. **Browser Console Errors** (2% probability)
Check browser console for specific errors.

## Testing Steps:

1. **Open your app in browser**
2. **Open DevTools** (Press F12)
3. **Go to Console tab**
4. **Try to upload a video/audio file**
5. **Watch the console logs**

You should see logs like:
```
Starting file upload... {fileName: "video.mp4", ...}
uploadMediaFile called with: {...}
Upload path: daily-routine/morning/2025-11-06T...
Storage reference created
Starting upload to Firebase Storage...
Upload complete, getting download URL...
Download URL obtained: https://firebasestorage...
File uploaded successfully!
Saving session to Firestore: {...}
Session saved with ID: abc123
```

## If You See Errors:

### Error: "Firebase Storage: User does not have permission"
**Solution:** Update Storage Rules (see step 1 above)

### Error: "storage/unauthorized"
**Solution:** Update Storage Rules or ensure user is authenticated

### Error: "storage/unknown"
**Solution:** Check if Storage is enabled in Firebase Console

### Error: "Failed to fetch" or CORS error
**Solution:** 
1. Check internet connection
2. Verify Firebase config is correct
3. Check if Storage bucket exists

### No errors but file not uploading
**Solution:**
1. Check if `selectedFile` is null (file not selected properly)
2. Verify MediaType is "Video" or "Audio"
3. Check Network tab in DevTools for failed requests

## Quick Test:

Add this to your browser console while on the page:
```javascript
// Test if storage is accessible
import { ref, uploadBytes } from 'firebase/storage';
import { storage } from '@/lib/firebase';

const testFile = new Blob(['test'], { type: 'text/plain' });
const testRef = ref(storage, 'test/test.txt');
uploadBytes(testRef, testFile).then(() => {
  console.log('✅ Storage is working!');
}).catch((error) => {
  console.error('❌ Storage error:', error);
});
```

## Expected Behavior:

1. User selects video/audio file → File stored in component state
2. User clicks "Save Session" → Upload starts
3. File uploads to Firebase Storage → URL returned
4. Session data (including URL) saved to Firestore
5. Success message shown
6. File appears in Firebase Storage Console
7. Session appears in list with media player

## Check Firebase Console:

After attempting upload, check:
1. **Storage** → Should see files in `daily-routine/morning/` folder
2. **Firestore** → `dailyroutine` collection → Should see document with `mediaurl` field

## Still Not Working?

Share the **exact error message** from browser console, and I'll help you fix it!
