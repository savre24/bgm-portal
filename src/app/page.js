import prisma from '@/lib/prisma';
import HomeClient from '@/components/HomeClient';

export const revalidate = 0; // Fetch fresh data on every request

export default async function Homepage() {
  let categories = [];
  let albums = [];
  let adsenseEnabled = false;
  let adsensePubId = '';
  let adsenseHeaderAd = '';

  try {
    // 1. Fetch categories with album counts
    categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { albums: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    // 2. Fetch albums with categories and tracks count
    albums = await prisma.album.findMany({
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

    // 3. Fetch AdSense configurations
    const settings = await prisma.setting.findMany();
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.key] = s.value;
    });

    adsenseEnabled = settingsObj.adsense_enabled === 'true';
    adsensePubId = settingsObj.adsense_pub_id || '';
    adsenseHeaderAd = settingsObj.adsense_header_ad || '';
  } catch (err) {
    console.error('Error fetching homepage data:', err);
  }

  return (
    <HomeClient 
      initialCategories={categories} 
      initialAlbums={albums}
      adsenseEnabled={adsenseEnabled}
      adsensePubId={adsensePubId}
      adsenseHeaderAd={adsenseHeaderAd}
    />
  );
}
