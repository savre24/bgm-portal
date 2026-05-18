'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Music } from 'lucide-react';
import AudioPlayer from '@/components/AudioPlayer';
import styles from '@/styles/public.module.css';

export default function RootLayoutClient({ children, siteTitle, siteLogo }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className={styles.container}>
      {/* Header Navigation Header (Visible only on Public pages) */}
      <header className={styles.navbar}>
        <Link href="/" className={styles.logo}>
          {siteLogo ? (
            <img src={siteLogo} alt={siteTitle} style={{ maxHeight: '40px', objectFit: 'contain' }} />
          ) : (
            <>
              <Music className={styles.logoAccent} size={26} />
              <span>
                {siteTitle.split(' ')[0]} 
                <span className={styles.logoAccent}>
                  {siteTitle.split(' ').slice(1).join(' ') || 'Studio'}
                </span>
              </span>
            </>
          )}
        </Link>

        <div className={styles.navLinks}>
          <Link href="/" className={styles.navLink}>Home</Link>
        </div>
      </header>

      {/* Dynamic Pages Area */}
      {children}

      {/* Persistent Audio Widget (Visible only on Public pages) */}
      <AudioPlayer />
    </div>
  );
}
