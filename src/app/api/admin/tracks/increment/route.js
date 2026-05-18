import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action'); // 'play' or 'download'
    const id = searchParams.get('id'); // track ID

    if (!id || !action) {
      return NextResponse.json({ error: 'Track ID and action parameters are required' }, { status: 400 });
    }

    let track;

    if (action === 'play') {
      track = await prisma.track.update({
        where: { id },
        data: {
          playCount: { increment: 1 }
        }
      });
    } else if (action === 'download') {
      track = await prisma.track.update({
        where: { id },
        data: {
          downloadCount: { increment: 1 }
        }
      });
    } else {
      return NextResponse.json({ error: 'Invalid action parameter' }, { status: 400 });
    }

    return NextResponse.json({ success: true, playCount: track.playCount, downloadCount: track.downloadCount });
  } catch (error) {
    console.error('Increment metric error:', error);
    return NextResponse.json({ error: 'Failed to update track metrics' }, { status: 500 });
  }
}
