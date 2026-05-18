import prisma from '@/lib/prisma';
import { AudioProvider } from '@/components/AudioContext';
import RootLayoutClient from '@/components/RootLayoutClient';
import Script from 'next/script';
import "./globals.css";

export async function generateMetadata() {
  try {
    const siteTitleSetting = await prisma.setting.findUnique({ where: { key: 'site_title' } });
    const title = siteTitleSetting?.value || 'BGM Studio Ringtones';
    return {
      title: `${title} | Premium Movie Soundtracks & Ringtones`,
      description: `Listen to and download high-quality BGM ringtones, theme music, and soundtracks for your mobile device. Categorized movie soundtracks auto-imported from TMDB.`,
    };
  } catch (err) {
    return {
      title: 'BGM Studio Ringtones',
      description: 'Download premium mobile ringtones.',
    };
  }
}

export default async function RootLayout({ children }) {
  let siteTitle = 'BGM Studio';
  let siteLogo = '';
  let adsenseEnabled = false;
  let adsensePubId = '';

  try {
    const settings = await prisma.setting.findMany();
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.key] = s.value;
    });

    siteTitle = settingsObj.site_title || 'BGM Studio';
    siteLogo = settingsObj.site_logo || '';
    adsenseEnabled = settingsObj.adsense_enabled === 'true';
    adsensePubId = settingsObj.adsense_pub_id || '';
  } catch (err) {
    console.error('Error fetching settings for layout:', err);
  }

  return (
    <html lang="en">
      <body>
        {/* Dynamic Google AdSense Auto-Ads Injection */}
        {adsenseEnabled && adsensePubId && (
          <Script 
            id="adsense-init"
            async 
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsensePubId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        <AudioProvider>
          <RootLayoutClient siteTitle={siteTitle} siteLogo={siteLogo}>
            {children}
          </RootLayoutClient>
        </AudioProvider>
      </body>
    </html>
  );
}
