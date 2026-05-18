import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import AlbumClient from '@/components/AlbumClient';

export const revalidate = 0;

// Dynamic SEO Engine for Movie Albums
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;

  if (!slug) return {};

  try {
    const album = await prisma.album.findUnique({
      where: { slug },
      include: {
        category: {
          select: { name: true }
        }
      }
    });

    if (!album) {
      return {
        title: 'Movie Album Not Found | BGM Studio',
      };
    }

    const seoTitle = `${album.title} BGM Ringtones Download | ${album.composer || 'Soundtrack'} BGMs`;
    const seoDesc = `Listen to and download high-quality BGM ringtones and backgrounds from ${album.title} (${album.releaseDate || 'N/A'}). Composed by ${album.composer || 'N/A'} and directed by ${album.director || 'N/A'}. Premium MP3 audio track downloads in the ${album.category.name} library.`;

    return {
      title: seoTitle,
      description: seoDesc,
      openGraph: {
        title: seoTitle,
        description: seoDesc,
        type: 'music.album',
        images: album.posterPath ? [{ url: album.posterPath, alt: album.title }] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: seoTitle,
        description: seoDesc,
        images: album.posterPath ? [album.posterPath] : [],
      }
    };
  } catch (err) {
    console.error('Error generating album metadata:', err);
    return {
      title: 'Movie Soundtrack Album BGM',
    };
  }
}

export default async function AlbumPage({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;

  if (!slug) {
    return notFound();
  }

  let album = null;
  let tracks = [];
  let adsenseEnabled = false;
  let adsensePubId = '';
  let adsenseSidebarAd = '';

  try {
    // 1. Fetch album matching slug
    album = await prisma.album.findUnique({
      where: { slug },
      include: {
        category: {
          select: { name: true, slug: true }
        }
      }
    });

    if (!album) {
      return notFound();
    }

    // 2. Fetch tracks belonging to this album
    tracks = await prisma.track.findMany({
      where: { albumId: album.id },
      orderBy: { title: 'asc' }
    });

    // 3. Fetch related albums in the same category (up to 5, excluding current album)
    const relatedAlbums = await prisma.album.findMany({
      where: {
        categoryId: album.categoryId,
        id: { not: album.id }
      },
      take: 5,
      orderBy: { title: 'asc' }
    });

    // 4. Fetch AdSense configurations
    const settings = await prisma.setting.findMany();
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.key] = s.value;
    });

    adsenseEnabled = settingsObj.adsense_enabled === 'true';
    adsensePubId = settingsObj.adsense_pub_id || '';
    adsenseSidebarAd = settingsObj.adsense_sidebar_ad || '';

    return (
      <AlbumClient 
        album={album} 
        tracks={tracks}
        relatedAlbums={relatedAlbums}
        adsenseEnabled={adsenseEnabled}
        adsensePubId={adsensePubId}
        adsenseSidebarAd={adsenseSidebarAd}
      />
    );
  } catch (err) {
    console.error('Error fetching album details:', err);
    return notFound();
  }
}
