import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import AdmZip from 'adm-zip';
import prisma from '@/lib/prisma';
import { getAdminFromRequest } from '@/lib/auth';
import { slugify, cleanFileName } from '@/lib/utils';

export async function POST(request) {
  try {
    // 1. Verify admin session
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const albumId = formData.get('albumId');
    const files = formData.getAll('files');

    if (!albumId) {
      return NextResponse.json({ error: 'Album ID is required' }, { status: 400 });
    }

    // 2. Fetch target Album
    const album = await prisma.album.findUnique({
      where: { id: albumId }
    });

    if (!album) {
      return NextResponse.json({ error: 'Album not found' }, { status: 404 });
    }

    if (!files || files.length === 0 || (files.length === 1 && files[0].size === 0)) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
    }

    const tracksImported = [];
    const relativeFolder = `uploads/tracks/${album.slug}`;
    const destinationDir = path.join(process.cwd(), 'public', relativeFolder);

    // Ensure folder exists
    if (!fs.existsSync(destinationDir)) {
      fs.mkdirSync(destinationDir, { recursive: true });
    }

    // 3. Process each uploaded file
    for (const file of files) {
      const fileName = file.name;
      const fileExt = path.extname(fileName).toLowerCase();
      const bytes = await file.arrayBuffer();
      const fileBuffer = Buffer.from(bytes);

      // A. Handle ZIP extraction
      if (fileExt === '.zip') {
        try {
          const zip = new AdmZip(fileBuffer);
          const zipEntries = zip.getEntries();

          for (const entry of zipEntries) {
            // Ignore directories and non-MP3 files
            if (entry.isDirectory || !entry.entryName.toLowerCase().endsWith('.mp3')) {
              continue;
            }

            // Extract raw filename (e.g. path/to/song.mp3 -> song.mp3)
            const baseEntryName = path.basename(entry.entryName);
            const cleanedName = cleanFileName(baseEntryName);
            const entryExt = path.extname(baseEntryName);
            
            // Create a secure file name
            const secureName = `${slugify(cleanedName)}_${Date.now()}_${Math.floor(Math.random() * 1000)}${entryExt}`;
            const destinationFile = path.join(destinationDir, secureName);
            
            const entryData = entry.getData();
            fs.writeFileSync(destinationFile, entryData);

            // Register track
            const filePath = `/${relativeFolder}/${secureName}`;
            const track = await prisma.track.create({
              data: {
                title: cleanedName,
                filePath,
                fileSize: entryData.length,
                duration: 30, // Default ringtone length, can be updated manually
                albumId: album.id
              }
            });

            tracksImported.push(track);
          }
        } catch (zipErr) {
          console.error(`Error extracting ZIP: ${fileName}`, zipErr);
          return NextResponse.json({ error: `Failed to extract ZIP: ${fileName}` }, { status: 500 });
        }
      } 
      // B. Handle single MP3 uploads
      else if (fileExt === '.mp3') {
        const cleanedName = cleanFileName(fileName);
        const secureName = `${slugify(cleanedName)}_${Date.now()}${fileExt}`;
        const destinationFile = path.join(destinationDir, secureName);

        fs.writeFileSync(destinationFile, fileBuffer);

        // Register track
        const filePath = `/${relativeFolder}/${secureName}`;
        const track = await prisma.track.create({
          data: {
            title: cleanedName,
            filePath,
            fileSize: file.size,
            duration: 30, // Default duration
            albumId: album.id
          }
        });

        tracksImported.push(track);
      } else {
        // Skip unsupported files
        continue;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully uploaded and registered ${tracksImported.length} track(s).`,
      tracks: tracksImported
    });
  } catch (error) {
    console.error('Track upload handler error:', error);
    return NextResponse.json({ error: 'Failed to process track upload' }, { status: 500 });
  }
}
