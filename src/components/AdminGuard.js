'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import styles from '@/styles/admin.module.css';

export default function AdminGuard({ children }) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function checkAuth() {
      // Don't guard setup or login pages themselves to avoid infinite redirects
      if (pathname === '/admin/setup' || pathname === '/admin/login') {
        setLoading(false);
        return;
      }

      try {
        const verifyRes = await fetch('/api/admin/verify');
        if (verifyRes.ok) {
          setAuthorized(true);
          setLoading(false);
        } else {
          // If unauthorized, check if any admin exists in the database
          const setupCheck = await fetch('/api/admin/setup');
          const setupData = await setupCheck.json();
          
          if (setupData.exists) {
            router.push('/admin/login');
          } else {
            router.push('/admin/setup');
          }
        }
      } catch (err) {
        console.error('Guard auth check error:', err);
        router.push('/admin/login');
      }
    }

    checkAuth();
  }, [pathname, router]);

  if (pathname === '/admin/setup' || pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className={styles.authContainer} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="wave-container">
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
          Securing session...
        </p>
      </div>
    );
  }

  return authorized ? <>{children}</> : null;
}
