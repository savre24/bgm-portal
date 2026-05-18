import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { comparePassword, signToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { loginId, password } = await request.json();

    if (!loginId || !password) {
      return NextResponse.json({ error: 'Username or Email and password are required' }, { status: 400 });
    }

    const trimmedLogin = loginId.trim();

    // Query user by username or email
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: { equals: trimmedLogin } },
          { email: { equals: trimmedLogin.toLowerCase() } }
        ]
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const passwordCorrect = await comparePassword(password, user.passwordHash);
    if (!passwordCorrect) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Sign JWT and set session cookie
    const token = signToken({ userId: user.id, username: user.username, email: user.email });
    
    const cookieStore = await cookies();
    cookieStore.set('bgm_user_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    return NextResponse.json({ success: true, username: user.username });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
