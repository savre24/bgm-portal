'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Film, Music, Compass } from 'lucide-react';
import styles from '@/styles/public.module.css';

export default function HomeClient({ 
  initialCategories, 
  initialAlbums,
  adsenseEnabled,
  adsensePubId,
  adsenseHeaderAd
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('all');
  const [filteredAlbums, setFilteredAlbums] = useState(initialAlbums);

  // Initialize AdSense push once mounted
  useEffect(() => {
    if (adsenseEnabled && adsensePubId && adsenseHeaderAd) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (err) {
        console.warn('AdSense push warning:', err);
      }
    }
  }, [adsenseEnabled, adsensePubId, adsenseHeaderAd]);

  // Real-time filtering effect
  useEffect(() => {
    let result = initialAlbums;

    // Filter by Category Pill
    if (selectedCategorySlug !== 'all') {
      result = result.filter(album => album.category.slug === selectedCategorySlug);
    }

    // Filter by Search Query (Title, Director, Composer, Cast)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(album => 
        album.title.toLowerCase().includes(q) ||
        (album.director && album.director.toLowerCase().includes(q)) ||
        (album.composer && album.composer.toLowerCase().includes(q)) ||
        (album.cast && album.cast.toLowerCase().includes(q)) ||
        (album.description && album.description.toLowerCase().includes(q))
      );
    }

    setFilteredAlbums(result);
  }, [searchQuery, selectedCategorySlug, initialAlbums]);

  return (
    <div>
      {/* Search Header Hero */}
      <section className={styles.hero}>
        <h1 className={styles.heroTitle}>
          Find Your Perfect <br />
          <span className="gradient-text">BGM Ringtone</span>
        </h1>
        <p className={styles.heroSubtitle}>
          Download high-quality background scores, theme soundtracks, and customized mobile ringtones auto-grouped by movie.
        </p>

        {/* Real-time search box */}
        <div className={styles.searchHero}>
          <Search className={styles.searchIcon} size={22} />
          <input 
            type="text" 
            className={styles.searchHeroInput}
            placeholder="Search by Movie, Music Director, Composer, or Actor..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </section>

      {/* AdSense Top Header Banner Placement */}
      {adsenseEnabled && adsensePubId && adsenseHeaderAd && (
        <div className={styles.main} style={{ paddingTop: 0, paddingBottom: 0 }}>
          <div className={styles.adsenseBanner} style={{ margin: '0 auto 40px' }}>
            <ins 
              className="adsbygoogle"
              style={{ display: 'block', textAlign: 'center' }}
              data-ad-client={adsensePubId}
              data-ad-slot={adsenseHeaderAd}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          </div>
        </div>
      )}

      {/* Categories Horizontal Scroll Slider */}
      <section className={styles.filterPills}>
        <button 
          className={`${styles.pill} ${selectedCategorySlug === 'all' ? styles.activePill : ''}`}
          onClick={() => setSelectedCategorySlug('all')}
        >
          All Genres
        </button>
        {initialCategories.map(cat => (
          <button 
            key={cat.id}
            className={`${styles.pill} ${selectedCategorySlug === cat.slug ? styles.activePill : ''}`}
            onClick={() => setSelectedCategorySlug(cat.slug)}
          >
            {cat.name} ({cat._count.albums})
          </button>
        ))}
      </section>

      {/* Movie Covers Grid */}
      <main className={styles.main}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            {selectedCategorySlug === 'all' ? 'Latest Soundtrack Covers' : `${initialCategories.find(c => c.slug === selectedCategorySlug)?.name} Soundtracks`}
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Showing {filteredAlbums.length} album(s)
          </span>
        </div>

        {filteredAlbums.length === 0 ? (
          <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Compass size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
            <h3>No Albums Found</h3>
            <p style={{ marginTop: '8px' }}>We couldn't find any covers matching your filters. Try searching for something else!</p>
          </div>
        ) : (
          <div className="grid-container">
            {filteredAlbums.map(album => (
              <Link 
                key={album.id}
                href={`/albums/${album.slug}`}
                className="glass-panel glass-panel-hover"
                style={{ padding: '12px', display: 'flex', flexDirection: 'column', textDecoration: 'none' }}
              >
                {album.posterPath ? (
                  <img 
                    src={album.posterPath} 
                    alt={album.title} 
                    style={{ width: '100%', aspectRatio: '2/3', borderRadius: '8px', objectFit: 'cover', marginBottom: '12px', border: '1px solid var(--border-light)' }} 
                  />
                ) : (
                  <div style={{ width: '100%', aspectRatio: '2/3', borderRadius: '8px', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                    <Film size={28} style={{ opacity: 0.2 }} />
                  </div>
                )}
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', height: '36px', marginBottom: '8px', lineHeight: 1.3 }}>
                  {album.title}
                </h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
                  <span style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>{album.category.name}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Music size={12} />
                    <span>{album._count.tracks} tracks</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
