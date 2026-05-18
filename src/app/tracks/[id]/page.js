import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import DownloadClient from '@/components/DownloadClient';

export const revalidate = 0;

// Dynamic SEO Engine for Individual Ringtone Tracks
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  if (!id) return {};

  try {
    const track = await prisma.track.findUnique({
      where: { id }
    });

    if (!track) {
      return {
        title: 'Track Not Found | BGM Studio',
      };
    }

    const album = await prisma.album.findUnique({
      where: { id: track.albumId }
    });

    const seoTitle = `Download ${track.title} BGM Ringtone | ${album?.title || 'Soundtrack'} BGMs`;
    const seoDesc = `Free MP3 download: Get the premium background ringtone "${track.title}" from the movie ${album?.title || 'Soundtrack'}. Composed by ${album?.composer || 'N/A'}. High-fidelity BGM download with visual circular countdown, optimized for all mobile platforms.`;

    return {
      title: seoTitle,
      description: seoDesc,
      openGraph: {
        title: seoTitle,
        description: seoDesc,
        type: 'music.song',
        images: album?.posterPath ? [{ url: album.posterPath, alt: track.title }] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: seoTitle,
        description: seoDesc,
        images: album?.posterPath ? [album.posterPath] : [],
      }
    };
  } catch (err) {
    console.error('Error generating track metadata:', err);
    return {
      title: 'Download Movie Ringtone Track',
    };
  }
}

export default async function DownloadPage({ params }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  if (!id) {
    return notFound();
  }

  let track = null;
  let album = null;
  let adsenseEnabled = false;
  let adsensePubId = '';
  let adsenseDownloadAd = '';

  try {
    // 1. Fetch track matching ID
    track = await prisma.track.findUnique({
      where: { id }
    });

    if (!track) {
      return notFound();
    }

    // 2. Fetch parent Album
    album = await prisma.album.findUnique({
      where: { id: track.albumId }
    });

    // 3. Fetch AdSense configurations
    const settings = await prisma.setting.findMany();
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.key] = s.value;
    });

    adsenseEnabled = settingsObj.adsense_enabled === 'true';
    adsensePubId = settingsObj.adsense_pub_id || '';
    adsenseDownloadAd = settingsObj.adsense_download_ad || '';
  } catch (err) {
    console.error('Error fetching track/album for download:', err);
    return notFound();
  }

  return (
    <DownloadClient 
      track={track} 
      album={album}
      adsenseEnabled={adsenseEnabled}
      adsensePubId={adsensePubId}
      adsenseDownloadAd={adsenseDownloadAd}
    />
  );
}
