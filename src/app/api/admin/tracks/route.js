import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import prisma from '@/lib/prisma';
import { getAdminFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const albumId = searchParams.get('albumId');

    if (!albumId) {
      return NextResponse.json({ error: 'Album ID is required' }, { status: 400 });
    }

    const tracks = await prisma.track.findMany({
      where: { albumId },
      orderBy: { title: 'asc' }
    });

    return NextResponse.json(tracks);
  } catch (error) {
    console.error('Fetch tracks error:', error);
    return NextResponse.json({ error: 'Failed to fetch tracks' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    // 1. Verify admin session
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Track ID is required' }, { status: 400 });
    }

    // 2. Fetch track info
    const track = await prisma.track.findUnique({
      where: { id }
    });

    if (!track) {
      return NextResponse.json({ error: 'Track not found' }, { status: 404 });
    }

    // 3. Delete physical file
    try {
      const fullFilePath = path.join(process.cwd(), 'public', track.filePath);
      if (fs.existsSync(fullFilePath)) {
        fs.unlinkSync(fullFilePath);
      }
    } catch (err) {
      console.error(`Failed to delete physical track file: ${track.filePath}`, err);
    }

    // 4. Delete DB record
    await prisma.track.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete track error:', error);
    return NextResponse.json({ error: 'Failed to delete track' }, { status: 500 });
  }
}
