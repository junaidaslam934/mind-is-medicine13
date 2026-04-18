import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Create response
    const response = NextResponse.json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
    
    // Clear all auth-related cookies
    const cookiesToClear = [
      'accessToken',
      'refreshToken',
      'idToken',
      'firebase-auth-token',
      'auth-token',
      'session',
      'user-session'
    ];
    
    cookiesToClear.forEach(cookieName => {
      // Clear cookie with different path and domain combinations
      response.cookies.set(cookieName, '', {
        expires: new Date(0),
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });
      
      // Also clear without httpOnly in case it was set that way
      response.cookies.set(cookieName, '', {
        expires: new Date(0),
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });
    });
    
    return response;
    
  } catch (error) {
    console.error("Logout API error:", error);
    
    return NextResponse.json(
      { success: false, error: 'Logout failed' },
      { status: 500 }
    );
  }
}