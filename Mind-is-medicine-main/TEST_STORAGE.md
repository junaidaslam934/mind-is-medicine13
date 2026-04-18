# Test Firebase Storage Access

## Step 1: Check Current Rules

1. Go to: https://console.firebase.google.com
2. Select: mind-is-medicine-a3cd0
3. Click: Storage → Rules
4. What do you see?

### If you see this:
```javascript
allow read, write: if request.auth != null;
```
**This is BLOCKING uploads!**

### Change it to:
```javascript
allow read, write: if true;
```

## Step 2: Test Upload in Browser Console

1. Open your app
2. Press F12 to open DevTools
3. Go to Console tab
4. Paste this code:

```javascript
// Test Firebase Storage
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './src/lib/firebase';

const testBlob = new Blob(['test'], { type: 'text/plain' });
const testRef = ref(storage, 'test-upload.txt');

uploadBytes(testRef, testBlob)
  .then(() => getDownloadURL(testRef))
  .then(url => console.log('✅ Storage works! URL:', url))
  .catch(error => console.error('❌ Storage error:', error.code, error.message));
```

## Step 3: Check Error Messages

When you try to upload a video, look for these errors:

### Error: "storage/unauthorized"
**Cause:** Storage rules are blocking
**Fix:** Update rules to `allow read, write: if true;`

### Error: "storage/unknown"
**Cause:** Storage not initialized
**Fix:** Enable Storage in Firebase Console

### Error: "Failed to upload media file"
**Cause:** Check the detailed error in console
**Fix:** Look at the error message for specific issue

## Step 4: Verify Rules Are Published

After updating rules:
1. Click "Publish" button
2. Wait 10-30 seconds for rules to propagate
3. Refresh your app page
4. Try upload again

## Step 5: Check Storage Location

After successful upload, check:
1. Firebase Console → Storage → Files
2. Look for folder: `daily-routine/morning/`
3. You should see uploaded files there

## Common Issues:

❌ **Rules not updated** → Update to `allow read, write: if true;`
❌ **Rules not published** → Click Publish button
❌ **Rules not propagated** → Wait 30 seconds after publishing
❌ **Wrong storage bucket** → Verify bucket name matches config
❌ **Storage not enabled** → Enable Storage in Firebase Console

## Quick Fix:

If nothing works, use this SIMPLE rule:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

This allows ALL uploads. Once it works, you can add restrictions later.
