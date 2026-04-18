# Firebase Admin SDK Setup Guide

To enable/disable users in Firebase Authentication from the admin panel, you need to set up Firebase Admin SDK.

## Steps:

### 1. Install Firebase Admin SDK

```bash
npm install firebase-admin
```

### 2. Get Service Account Credentials

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `mind-is-medicine-a3cd0`
3. Click the gear icon → Project Settings
4. Go to "Service Accounts" tab
5. Click "Generate New Private Key"
6. Download the JSON file (keep it secure!)

### 3. Add Environment Variables

Add these to your `.env.local` file:

```env
FIREBASE_PROJECT_ID=mind-is-medicine-a3cd0
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@mind-is-medicine-a3cd0.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----\n"
```

**Important:** 
- Get these values from the downloaded JSON file
- The private key must include `\n` for line breaks
- Keep these credentials SECRET - never commit to git!

### 4. Update the API Route

Uncomment the code in `src/app/api/users/update-status/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

export async function POST(request: NextRequest) {
  try {
    const { uid, status } = await request.json();

    if (!uid || !status) {
      return NextResponse.json(
        { error: 'UID and status are required' },
        { status: 400 }
      );
    }

    const auth = admin.auth();
    
    // Disable or enable user in Firebase Auth
    await auth.updateUser(uid, {
      disabled: status === 'INACTIVE'
    });

    return NextResponse.json({
      success: true,
      message: 'User status updated successfully',
      uid,
      status
    });

  } catch (error) {
    console.error('Error updating user status:', error);
    return NextResponse.json(
      { error: 'Failed to update user status' },
      { status: 500 }
    );
  }
}
```

### 5. Add to .gitignore

Make sure your `.gitignore` includes:

```
.env.local
.env
firebase-adminsdk-*.json
```

### 6. Deploy to Vercel

Add the environment variables in Vercel:

1. Go to your Vercel project
2. Settings → Environment Variables
3. Add:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY`
4. Redeploy

## How It Works

When you click "Activate" or "Deactivate" in the user management:

1. **Firestore Update**: Updates `accountStatus` field in `users` collection
2. **Firebase Auth Update**: Calls API route to disable/enable user authentication
3. **Result**: User cannot login if status is INACTIVE

## Current Status

✅ Firestore update is working
⚠️ Firebase Auth update requires Admin SDK setup (follow steps above)

## Security Notes

- Service account credentials have full admin access
- Never expose them in client-side code
- Only use in server-side API routes
- Rotate credentials if compromised
- Use environment variables, never hardcode

## Testing

After setup, test by:

1. Go to User Management
2. Click "Deactivate" on a test user
3. Try logging in with that user → Should fail
4. Click "Activate" again
5. Try logging in → Should succeed
