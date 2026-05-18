import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    // 1. Verify admin
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Fetch statistics
    const totalCategories = await prisma.category.count();
    const totalAlbums = await prisma.album.count();
    const totalTracks = await prisma.track.count();
    
    // Sum play counts & download counts
    const tracksAggregate = await prisma.track.aggregate({
      _sum: {
        playCount: true,
        downloadCount: true
      }
    });

    const totalPlays = tracksAggregate._sum.playCount || 0;
    const totalDownloads = tracksAggregate._sum.downloadCount || 0;

    // Fetch latest tracks with album info
    const latestTracks = await prisma.track.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        album: {
          select: { title: true, slug: true }
        }
      }
    });

    return NextResponse.json({
      stats: {
        categories: totalCategories,
        albums: totalAlbums,
        tracks: totalTracks,
        plays: totalPlays,
        downloads: totalDownloads
      },
      latestTracks
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    return NextResponse.json({ error: 'Failed to compile stats' }, { status: 500 });
  }
}
