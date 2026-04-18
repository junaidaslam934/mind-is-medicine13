# Admin Authentication Setup

This document explains how to set up and use the admin authentication system with Firebase.

## Admin Credentials

The admin credentials are stored in Firebase Realtime Database. Default setup creates:
- **Email**: `adminmim@gmail.com`
- **Password**: `password`

## Setup Instructions

### 1. Initialize Admin Data (One-time setup)

Visit `/admin-setup` in your browser and click "Initialize Admin Data" to set up the admin account in Firebase Realtime Database.

### 2. Login as Admin

1. Go to `/login`
2. Enter the admin credentials (as stored in the database)
3. Click "Login"

The system will check the credentials against the Firebase Realtime Database under the `Admin` collection.

### 3. Forgot Password Flow

1. Go to `/login`
2. Click "Forgot Password?"
3. Enter any admin email that exists in the database
4. The system will check if the email belongs to an admin
5. If it's an admin email, you'll be redirected to a password reset page
6. Enter your new password and confirm it
7. Click "Reset Password" - this will update the password in the database

## Features

- ✅ Admin login with database-stored credentials
- ✅ Dynamic admin email detection from database
- ✅ Forgot password functionality for admin
- ✅ Password reset flow with database updates
- ✅ Firebase Realtime Database integration
- ✅ Role-based authentication (ADMIN vs USER)
- ✅ Secure token management

## File Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── Login/SignInForm.tsx          # Updated with admin login
│   │   ├── ForgetPassword/               # Forgot password flow
│   │   └── ResetPassword/                # Password reset flow
│   └── admin/
│       └── AdminSetup.tsx                # Admin initialization
├── lib/
│   ├── firebase.ts                       # Firebase configuration
│   └── auth/
│       └── firebaseAuth.ts               # Authentication functions
└── scripts/
    └── initializeAdmin.ts                # Admin data initialization
```

## Database Structure

The admin data is stored in Firebase Realtime Database under the `Admin` collection:

```json
{
  "Admin": {
    "admin1": {
      "email": "adminmim@gmail.com",
      "password": "password",
      "username": "Admin",
      "role": "ADMIN",
      "createdAt": "2024-11-04T...",
      "updatedAt": "2024-11-04T..."
    }
  }
}
```

## Security Notes

- In production, passwords should be hashed
- Consider implementing proper email verification
- Add rate limiting for login attempts
- Use environment variables for sensitive data
- Implement proper token validation for password resets

## Next Steps

1. Run the admin setup at `/admin-setup`
2. Test the login flow with database credentials
3. Test the forgot password flow
4. Add more admin users to the database if needed
5. Customize the UI as needed