# Firebase Storage Setup Guide

## Issue: Videos and Audio Not Uploading

### Possible Causes:

1. **Firebase Storage Rules** - Storage might be blocking uploads
2. **Storage Not Enabled** - Firebase Storage might not be enabled in the project
3. **CORS Issues** - Cross-origin issues might be blocking uploads
4. **File Size Limits** - Files might be too large

### Solution Steps:

## 1. Check Firebase Storage Rules

Go to Firebase Console → Storage → Rules

**Current rules might be:**
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;  // Only authenticated users
    }
  }
}
```

**Change to (for testing):**
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;  // Allow all (TEMPORARY - for testing only!)
    }
  }
}
```

**Or better (for production):**
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /daily-routine/{routineType}/{fileName} {
      // Allow uploads for video and audio files
      allow read: if true;
      allow write: if request.resource.size < 100 * 1024 * 1024  // 100MB limit
                   && (request.resource.contentType.matches('video/.*') 
                   || request.resource.contentType.matches('audio/.*'));
    }
  }
}
```

## 2. Enable Firebase Storage

1. Go to Firebase Console
2. Navigate to Storage
3. Click "Get Started"
4. Choose your location
5. Set up security rules

## 3. Check Browser Console

Open browser DevTools (F12) and check:
- Console tab for errors
- Network tab to see if upload requests are being made
- Look for CORS errors or 403 Forbidden errors

## 4. Test Upload Flow

The code now includes detailed logging. Check console for:
```
Starting file upload...
uploadMediaFile called with: {...}
Upload path: daily-routine/morning/...
Storage reference created
Starting upload to Firebase Storage...
Upload complete, getting download URL...
Download URL obtained: https://...
File uploaded successfully!
Saving session to Firestore: {...}
Session saved with ID: ...
```

## 5. Verify Storage Bucket

Check that the storage bucket in firebase.ts matches your Firebase project:
```
storageBucket: "mind-is-medicine-a3cd0.appspot.com"
```

## 6. Check Authentication

If storage rules require authentication, make sure user is logged in:
- Check if `auth.currentUser` exists
- Verify user has proper permissions

## 7. File Size Limits

Default Firebase Storage limits:
- Free tier: 5GB total storage
- Single file: No hard limit, but consider network timeouts
- Recommended: Keep files under 100MB

## 8. CORS Configuration

If getting CORS errors, you may need to configure CORS for your storage bucket:

Create a `cors.json` file:
```json
[
  {
    "origin": ["*"],
    "method": ["GET", "POST", "PUT", "DELETE"],
    "maxAgeSeconds": 3600
  }
]
```

Apply with gsutil:
```bash
gsutil cors set cors.json gs://mind-is-medicine-a3cd0.appspot.com
```

## Testing Checklist:

- [ ] Firebase Storage is enabled in console
- [ ] Storage rules allow writes
- [ ] User is authenticated (if required by rules)
- [ ] File size is reasonable (< 100MB)
- [ ] Browser console shows no errors
- [ ] Network tab shows upload request
- [ ] Storage bucket name is correct

## Debug Commands:

Check what's being logged in browser console when you:
1. Select a video/audio file
2. Click "Save Session"
3. Look for the detailed logs added to the code

The logs will show exactly where the process fails.
