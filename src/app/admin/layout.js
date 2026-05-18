'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Film, 
  Settings, 
  LogOut,
  Music,
  Users
} from 'lucide-react';
import AdminGuard from '@/components/AdminGuard';
import styles from '@/styles/admin.module.css';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const isAuthPage = pathname === '/admin/login' || pathname === '/admin/setup';

  const [siteTitle, setSiteTitle] = useState('BGM Studio');
  const [siteLogo, setSiteLogo] = useState('');

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/admin/settings');
        if (res.ok) {
          const data = await res.json();
          if (data.site_title) {
            setSiteTitle(data.site_title);
          }
          if (data.site_logo) {
            setSiteLogo(data.site_logo);
          }
        }
      } catch (err) {
        console.error('Failed to load settings in AdminLayout:', err);
      }
    }
    
    if (!isAuthPage) {
      loadSettings();
    }
  }, [isAuthPage]);

  async function handleLogout() {
    try {
      const res = await fetch('/api/admin/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/admin/login');
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Categories', path: '/admin/categories', icon: FolderKanban },
    { name: 'Albums (TMDB)', path: '/admin/albums', icon: Film },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <AdminGuard>
      {isAuthPage ? (
        children
      ) : (
        <div className={styles.container}>
          {/* Sidebar Drawer */}
          <aside className={styles.sidebar}>
            <div className={styles.logoArea}>
              {siteLogo ? (
                <img src={siteLogo} alt={siteTitle} style={{ maxHeight: '36px', objectFit: 'contain', borderRadius: '4px' }} />
              ) : (
                <>
                  <Music className={styles.logoAccent} size={28} />
                  <span>
                    {siteTitle.split(' ')[0]} 
                    <span className={styles.logoAccent}>
                      {siteTitle.split(' ').slice(1).join(' ') || 'Studio'}
                    </span>
                  </span>
                </>
              )}
            </div>

            <nav className={styles.nav}>
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = pathname === item.path;
                return (
                  <Link 
                    key={item.path} 
                    href={item.path} 
                    className={`${styles.navItem} ${isActive ? styles.activeNavItem : ''}`}
                  >
                    <Icon size={20} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}

              <button onClick={handleLogout} className={styles.logoutBtn}>
                <LogOut size={20} />
                <span>Sign Out</span>
              </button>
            </nav>
          </aside>

          {/* Main Workspace */}
          <main className={styles.main}>
            {children}
          </main>
        </div>
      )}
    </AdminGuard>
  );
}
