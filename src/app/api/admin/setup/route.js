import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { hashPassword, signToken } from '@/lib/auth';

async function ensureDatabaseSchema() {
  try {
    await prisma.admin.count();
  } catch (e) {
    console.log('Database tables missing. Running programmatic self-healing schema sync...');
    try {
      const { execSync } = require('child_process');
      execSync('node ./node_modules/prisma/build/index.js db push --schema=public/prisma/schema.prisma --accept-data-loss', { stdio: 'inherit' });
      console.log('Database schema synchronized successfully!');
    } catch (err) {
      console.error('Self-healing database sync failed:', err);
      throw err;
    }
  }
}

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDatabaseSchema();
    const adminCount = await prisma.admin.count();
    return NextResponse.json({ exists: adminCount > 0 });
  } catch (error) {
    console.error('Setup check error:', error);
    return NextResponse.json({ error: 'Database check failed' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await ensureDatabaseSchema();
    const adminCount = await prisma.admin.count();
    
    // Setup can only be run if no admin accounts exist
    if (adminCount > 0) {
      return NextResponse.json({ error: 'Setup already completed' }, { status: 400 });
    }

    const { username, password, tmdbApiKey } = await request.json();

    if (!username || !password || username.trim() === '' || password.length < 6) {
      return NextResponse.json(
        { error: 'Invalid input. Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    // Create the admin
    const passwordHash = await hashPassword(password);
    const admin = await prisma.admin.create({
      data: {
        username: username.trim(),
        passwordHash,
      },
    });

    // Save TMDB Key in settings if provided
    if (tmdbApiKey && tmdbApiKey.trim() !== '') {
      await prisma.setting.upsert({
        where: { key: 'tmdb_api_key' },
        update: { value: tmdbApiKey.trim() },
        create: { key: 'tmdb_api_key', value: tmdbApiKey.trim() },
      });
    }

    // Sign in the user
    const token = signToken({ adminId: admin.id, username: admin.username });
    
    const cookieStore = await cookies();
    cookieStore.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return NextResponse.json({ success: true, username: admin.username });
  } catch (error) {
    console.error('Setup execution error:', error);
    return NextResponse.json({ error: 'Admin creation failed' }, { status: 500 });
  }
}
