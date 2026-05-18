'use client';

import { useEffect, useState } from 'react';
import { 
  FolderKanban, 
  Film, 
  Music, 
  Play, 
  Download,
  Calendar,
  Layers
} from 'lucide-react';
import styles from '@/styles/admin.module.css';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/admin/stats');
        if (res.ok) {
          const statsData = await res.json();
          setData(statsData);
        }
      } catch (err) {
        console.error('Fetch stats failed:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '12px' }}>
        <div className="wave-container">
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard statistics...</p>
      </div>
    );
  }

  const { stats, latestTracks } = data || {
    stats: { categories: 0, albums: 0, tracks: 0, plays: 0, downloads: 0 },
    latestTracks: []
  };

  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>System Control Room</h1>
        <p className={styles.subtitle}>Overview of your BGM Ringtone Repository</p>
      </header>

      {/* Metrics Grid */}
      <section className={styles.statsGrid}>
        <div className={`${styles.statCard} glass-panel`}>
          <div className={styles.statIcon} style={{ color: '#a855f7' }}>
            <Layers size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{stats.categories}</div>
            <div className={styles.statLabel}>Categories</div>
          </div>
        </div>

        <div className={`${styles.statCard} glass-panel`}>
          <div className={styles.statIcon} style={{ color: '#06b6d4' }}>
            <Film size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{stats.albums}</div>
            <div className={styles.statLabel}>Albums (Movies)</div>
          </div>
        </div>

        <div className={`${styles.statCard} glass-panel`}>
          <div className={styles.statIcon} style={{ color: '#10b981' }}>
            <Music size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{stats.tracks}</div>
            <div className={styles.statLabel}>Ringtone Tracks</div>
          </div>
        </div>

        <div className={`${styles.statCard} glass-panel`}>
          <div className={styles.statIcon} style={{ color: '#f59e0b' }}>
            <Play size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{stats.plays.toLocaleString()}</div>
            <div className={styles.statLabel}>Total Playbacks</div>
          </div>
        </div>

        <div className={`${styles.statCard} glass-panel`}>
          <div className={styles.statIcon} style={{ color: '#ef4444' }}>
            <Download size={24} />
          </div>
          <div>
            <div className={styles.statValue}>{stats.downloads.toLocaleString()}</div>
            <div className={styles.statLabel}>Total Downloads</div>
          </div>
        </div>
      </section>

      {/* Latest Activity Panel */}
      <section className={`${styles.panel} glass-panel`}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Recent Uploads</h2>
        </div>

        {latestTracks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <Music size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p>No tracks uploaded yet. Go to Albums (TMDB) to create an album and upload tracks!</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Track Title</th>
                  <th>Movie Album</th>
                  <th style={{ textAlign: 'center' }}><Play size={16} style={{ display: 'inline' }} /> Plays</th>
                  <th style={{ textAlign: 'center' }}><Download size={16} style={{ display: 'inline' }} /> Downloads</th>
                  <th>Upload Date</th>
                </tr>
              </thead>
              <tbody>
                {latestTracks.map(track => (
                  <tr key={track.id}>
                    <td style={{ fontWeight: 600 }}>{track.title}</td>
                    <td style={{ color: 'var(--accent-secondary)' }}>{track.album.title}</td>
                    <td style={{ textAlign: 'center' }}>{track.playCount}</td>
                    <td style={{ textAlign: 'center' }}>{track.downloadCount}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(track.createdAt).toLocaleDateString(undefined, { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
