import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import prisma from '@/lib/prisma';
import { getAdminFromRequest } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const album = await prisma.album.findUnique({
        where: { id },
        include: {
          category: {
            select: { name: true, slug: true }
          },
          _count: {
            select: { tracks: true }
          }
        }
      });
      if (!album) {
        return NextResponse.json({ error: 'Album not found' }, { status: 404 });
      }
      return NextResponse.json(album);
    }

    const categorySlug = searchParams.get('category');
    const artist = searchParams.get('artist'); // can search by artist, composer, director, cast
    const search = searchParams.get('search'); // general search term
    
    const where = {};

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    if (artist) {
      where.OR = [
        { director: { contains: artist } },
        { composer: { contains: artist } },
        { cast: { contains: artist } }
      ];
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { director: { contains: search } },
        { composer: { contains: search } },
        { cast: { contains: search } },
        { description: { contains: search } }
      ];
    }

    const albums = await prisma.album.findMany({
      where,
      include: {
        category: {
          select: { name: true, slug: true }
        },
        _count: {
          select: { tracks: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(albums);
  } catch (error) {
    console.error('Fetch albums error:', error);
    return NextResponse.json({ error: 'Failed to fetch albums' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      description,
      categoryId,
      tmdbId,
      releaseDate,
      posterPath,
      backdropPath,
      director,
      composer,
      cast
    } = body;

    if (!title || !categoryId) {
      return NextResponse.json({ error: 'Title and Category are required' }, { status: 400 });
    }

    // Generate unique slug
    let baseSlug = slugify(title);
    let slug = baseSlug;
    let counter = 1;
    
    while (true) {
      const existing = await prisma.album.findUnique({
        where: { slug }
      });
      if (!existing) break;
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Check if album already imported via TMDB
    if (tmdbId) {
      const existingTMDB = await prisma.album.findUnique({
        where: { tmdbId }
      });
      if (existingTMDB) {
        return NextResponse.json({ error: 'Movie already imported. You can edit it instead.' }, { status: 400 });
      }
    }

    const album = await prisma.album.create({
      data: {
        title,
        slug,
        description,
        tmdbId,
        releaseDate,
        posterPath,
        backdropPath,
        director,
        composer,
        cast,
        categoryId
      },
      include: {
        category: true
      }
    });

    return NextResponse.json(album);
  } catch (error) {
    console.error('Create album error:', error);
    return NextResponse.json({ error: 'Failed to create album' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Album ID is required' }, { status: 400 });
    }

    // Get album details along with tracks to clean up files
    const album = await prisma.album.findUnique({
      where: { id },
      include: { tracks: true }
    });

    if (!album) {
      return NextResponse.json({ error: 'Album not found' }, { status: 404 });
    }

    // Clean up physical files from disk
    album.tracks.forEach(track => {
      try {
        const fullFilePath = path.join(process.cwd(), 'public', track.filePath);
        if (fs.existsSync(fullFilePath)) {
          fs.unlinkSync(fullFilePath);
        }
      } catch (err) {
        console.error(`Failed to delete file: ${track.filePath}`, err);
      }
    });

    // Attempt to delete the album track upload folder if empty
    try {
      const albumDirPath = path.join(process.cwd(), 'public', 'uploads', 'tracks', album.slug);
      if (fs.existsSync(albumDirPath)) {
        fs.rmdirSync(albumDirPath); // only deletes if empty
      }
    } catch (err) {
      // It's fine if the folder isn't empty or doesn't exist
    }

    // Delete album from DB (tracks cascade delete due to schema)
    await prisma.album.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete album error:', error);
    return NextResponse.json({ error: 'Failed to delete album' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, zipUrl, zipDetails } = body;

    if (!id) {
      return NextResponse.json({ error: 'Album ID is required' }, { status: 400 });
    }

    const updatedAlbum = await prisma.album.update({
      where: { id },
      data: {
        zipUrl: zipUrl ? zipUrl.trim() : null,
        zipDetails: zipDetails ? zipDetails.trim() : null
      }
    });

    return NextResponse.json(updatedAlbum);
  } catch (error) {
    console.error('Update album ZIP settings error:', error);
    return NextResponse.json({ error: 'Failed to update album settings' }, { status: 500 });
  }
}
