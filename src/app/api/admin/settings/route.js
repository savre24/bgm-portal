import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import prisma from '@/lib/prisma';
import { getAdminFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const admin = await getAdminFromRequest(request);
    const settings = await prisma.setting.findMany();
    
    // Convert to a clean key-value object
    const settingsObj = {};
    settings.forEach(s => {
      // If NOT admin, do NOT leak the TMDB API Key!
      if (s.key === 'tmdb_api_key' && !admin) {
        settingsObj[s.key] = '';
      } else {
        settingsObj[s.key] = s.value;
      }
    });

    // Ensure default settings are present
    const defaults = {
      site_title: 'BGM Ringtones',
      adsense_enabled: 'false',
      adsense_pub_id: '',
      adsense_header_ad: '',
      adsense_sidebar_ad: '',
      adsense_download_ad: '',
      site_logo: '',
      tmdb_api_key: ''
    };

    const mergedSettings = { ...defaults, ...settingsObj };

    return NextResponse.json(mergedSettings);
  } catch (error) {
    console.error('Fetch settings error:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      
      // Handle logo upload
      const logoFile = formData.get('logo');
      if (logoFile && logoFile.name) {
        const bytes = await logoFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        // Clean name and save
        const fileExt = path.extname(logoFile.name);
        const fileName = `logo_${Date.now()}${fileExt}`;
        const filePath = path.join(process.cwd(), 'public', 'uploads', 'logos', fileName);
        
        // Ensure path exists
        const dirPath = path.dirname(filePath);
        if (!fs.existsSync(dirPath)) {
          fs.mkdirSync(dirPath, { recursive: true });
        }
        
        fs.writeFileSync(filePath, buffer);
        
        // Save database record
        const logoUrl = `/uploads/logos/${fileName}`;
        await prisma.setting.upsert({
          where: { key: 'site_logo' },
          update: { value: logoUrl },
          create: { key: 'site_logo', value: logoUrl },
        });

        return NextResponse.json({ success: true, logoUrl });
      }

      // Handle simple settings updates submitted as formData fields
      for (const [key, value] of formData.entries()) {
        if (key === 'logo') continue;
        await prisma.setting.upsert({
          where: { key },
          update: { value: value.toString() },
          create: { key, value: value.toString() },
        });
      }

      return NextResponse.json({ success: true });
    } else {
      // JSON payload settings update
      const body = await request.json();
      
      for (const [key, value] of Object.entries(body)) {
        await prisma.setting.upsert({
          where: { key },
          update: { value: value.toString() },
          create: { key, value: value.toString() },
        });
      }

      return NextResponse.json({ success: true });
    }
  } catch (error) {
    console.error('Save settings error:', error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
