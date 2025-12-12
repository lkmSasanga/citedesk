import { NextResponse } from 'next/server';
import { authenticate } from '@/lib/auth';
import { APP_CONFIG } from '@/lib/config';

/**
 * POST /api/auth
 * 
 * Authenticates user with password and sets auth cookie.
 */
export async function POST(req: Request) {
  if (!APP_CONFIG.authRequired) {
    return NextResponse.json({ success: true });
  }

  try {
    const { password } = await req.json();

    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { error: 'Password is required' },
        { status: 400 }
      );
    }

    const success = await authenticate(password);

    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

