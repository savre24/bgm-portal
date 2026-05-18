'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, Pause, Download, Music, Film, Calendar, User, UserCheck } from 'lucide-react';
import { useAudio } from '@/components/AudioContext';
import styles from '@/styles/public.module.css';
import AuthModal from '@/components/AuthModal';

export default function AlbumClient({
  album,
  tracks,
  relatedAlbums = [],
  adsenseEnabled,
  adsensePubId,
  adsenseSidebarAd
}) {
  const { currentTrack, isPlaying, playTrack } = useAudio();

  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Load public auth session on mount
  useEffect(() => {
    async function checkAuthSession() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.loggedIn) {
            setIsUserLoggedIn(true);
            setLoggedInUser(data.user.username);
          }
        }
      } catch (err) {
        console.warn('Auth check session error:', err);
      }
    }
    checkAuthSession();
  }, []);

  function handleAuthSuccess(username) {
    setIsUserLoggedIn(true);
    setLoggedInUser(username);
    // Instant download redirect after successful login/registration
    if (album.zipUrl) {
      window.open(album.zipUrl, '_blank');
    }
  }

  function handleZipDownloadClick() {
    if (isUserLoggedIn) {
      window.open(album.zipUrl, '_blank');
    } else {
      setIsAuthModalOpen(true);
    }
  }

  // Initialize AdSense push once mounted
  useEffect(() => {
    if (adsenseEnabled && adsensePubId && adsenseSidebarAd) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (err) {
        console.warn('AdSense push warning:', err);
      }
    }
  }, [adsenseEnabled, adsensePubId, adsenseSidebarAd]);

  // Helper: Split comma-separated string into list of tags
  function renderArtistLinks(artistStr) {
    if (!artistStr || artistStr.trim() === '') return 'N/A';
    
    const list = artistStr.split(',').map(item => item.trim());
    return list.map((item, idx) => (
      <span key={item}>
        <Link href={`/artists/${encodeURIComponent(item)}`} className={styles.tagLink}>
          {item}
        </Link>
        {idx < list.length - 1 ? ', ' : ''}
      </span>
    ));
  }

  return (
    <div style={{ marginTop: '100px' }}>
      {/* Main Tracklists & Sidebar Ads Layout */}
      <main className={styles.main}>
        
        {/* Spectacular Backdrop Banner Hero */}
        <section className={styles.movieHero}>
          {/* Ambient Blurred Dynamic Color Extractor Backdrop */}
          {(album.backdropPath || album.posterPath) && (
            <div 
              className={styles.ambientCoverBg} 
              style={{ backgroundImage: `url(${album.backdropPath || album.posterPath})` }}
            />
          )}
          
          {album.backdropPath && (
            <img src={album.backdropPath} alt={album.title} className={styles.backdropImage} />
          )}
          
          <div className={styles.movieContent}>
            {album.posterPath ? (
              <img src={album.posterPath} alt={album.title} className={styles.movieCover} />
            ) : (
              <div className={styles.movieCover} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-tertiary)' }}>
                <Film size={48} style={{ opacity: 0.2 }} />
              </div>
            )}

            <div className={styles.movieDetails}>
              <div className={styles.movieMetaPill}>
                {album.category.name} Album
              </div>
              
              <h1 className={styles.movieTitle}>{album.title}</h1>
              
              {album.releaseDate && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                  <Calendar size={15} className={styles.logoAccent} />
                  <span>Released: {album.releaseDate}</span>
                </div>
              )}

              {album.description && (
                <p className={styles.movieDescription}>{album.description}</p>
              )}

              {/* Crew Details Grid */}
              <div className={styles.crewGrid}>
                <div className={styles.crewItem}>
                  <strong><User size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} /> Music Director</strong>
                  <span>{renderArtistLinks(album.composer)}</span>
                </div>
                <div className={styles.crewItem}>
                  <strong><UserCheck size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} /> Director</strong>
                  <span>{renderArtistLinks(album.director)}</span>
                </div>
                <div className={styles.crewItem} style={{ gridColumn: '1 / -1' }}>
                  <strong>Starring Cast</strong>
                  <span>{renderArtistLinks(album.cast)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className={styles.tmdbGrid}>
          
          {/* Dynamic Full Album ZIP Download Box */}
          {album.zipUrl && (
            <div className="glass-panel" style={{
              gridColumn: '1 / -1',
              padding: '24px 28px',
              marginBottom: '4px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(139, 92, 246, 0.08) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '24px',
              flexWrap: 'wrap',
              boxShadow: '0 8px 30px rgba(99, 102, 241, 0.06)'
            }}>
              <div style={{ display: 'flex', gap: '18px', alignItems: 'center', minWidth: '280px', flex: 1 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '52px',
                  height: '52px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, var(--accent-secondary) 0%, #8b5cf6 100%)',
                  color: '#ffffff',
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)',
                  flexShrink: 0
                }}>
                  <Download size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                      Download Full Album ZIP
                    </h3>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      background: 'rgba(99, 102, 241, 0.15)',
                      color: 'var(--accent-secondary)',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      ZIP PACK
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                    {album.zipDetails || 'All high-quality ringtones bundled in a single package.'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                {isUserLoggedIn && (
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    ✓ Signed in as <strong>{loggedInUser}</strong>
                  </span>
                )}
                
                <button 
                  onClick={handleZipDownloadClick}
                  className="btn-primary"
                  style={{
                    padding: '12px 24px',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    borderRadius: '10px',
                    boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)',
                    background: 'linear-gradient(135deg, var(--accent-secondary) 0%, #8b5cf6 100%)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer'
                  }}
                >
                  <Download size={16} />
                  <span>Download Package (.ZIP)</span>
                </button>
              </div>
            </div>
          )}

          {/* Soundtracks Panel */}
          <section className="glass-panel" style={{ padding: '28px', height: 'fit-content' }}>
            <h2 className={styles.sectionTitle} style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Music className={styles.logoAccent} size={22} />
              <span>Available Ringtones ({tracks.length})</span>
            </h2>

            {tracks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                <Music size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <p>No tracks have been uploaded for this movie yet. Please check back later!</p>
              </div>
            ) : (
              <div>
                {tracks.map(track => {
                  const isCurrent = currentTrack?.id === track.id;
                  const isCurrentPlaying = isCurrent && isPlaying;

                  return (
                    <div key={track.id} className={styles.trackRow}>
                      <button 
                        onClick={() => playTrack(track, album)} 
                        className={styles.playBtn}
                      >
                        {isCurrentPlaying ? <Pause size={15} /> : <Play size={15} style={{ marginLeft: '1px' }} />}
                      </button>
                      
                      <div className={styles.trackTitle}>
                        <div style={{ color: isCurrent ? 'var(--accent-secondary)' : 'var(--text-primary)' }}>
                          {track.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 'normal', marginTop: '3px' }}>
                          Size: {(track.fileSize / (1024 * 1024)).toFixed(2)} MB | Duration: {track.duration}s
                        </div>
                      </div>

                      <div className={styles.trackStats}>
                        <span title="Plays">{track.playCount} plays</span>
                        <span title="Downloads">{track.downloadCount} dl</span>
                      </div>

                      <Link 
                        href={`/tracks/${track.id}`}
                        className="btn-primary"
                        style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '4px' }}
                      >
                        <Download size={12} />
                        <span>Download</span>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* AdSense Sidebar Slot Panel */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {adsenseEnabled && adsensePubId && adsenseSidebarAd ? (
              <div className="glass-panel" style={{ padding: '24px', position: 'sticky', top: '90px' }}>
                <h3 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px', textAlign: 'center' }}>Sponsored Link</h3>
                <div className={styles.adsenseBanner} style={{ minHeight: '300px', margin: 0 }}>
                  <ins 
                    className="adsbygoogle"
                    style={{ display: 'block', height: '300px' }}
                    data-ad-client={adsensePubId}
                    data-ad-slot={adsenseSidebarAd}
                    data-ad-format="rectangle"
                  />
                </div>
              </div>
            ) : (
              <div className="glass-panel" style={{ padding: '28px', position: 'sticky', top: '90px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Film size={40} style={{ margin: '0 auto 12px', opacity: 0.2 }} />
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Ringtone Instructions</h4>
                <p style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>
                  Click the play button to preview the ringtone. Click the Download button to proceed to our fast servers. Once downloaded, copy it to your mobile phone settings!
                </p>
              </div>
            )}

            {/* Related Albums Segment */}
            {relatedAlbums && relatedAlbums.length > 0 && (
              <div className="glass-panel" style={{ padding: '24px', position: 'sticky', top: '350px' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-bright)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Film className={styles.logoAccent} size={18} />
                  <span>Related Albums</span>
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {relatedAlbums.map(rel => (
                    <Link 
                      key={rel.id} 
                      href={`/albums/${rel.slug}`}
                      style={{ display: 'flex', gap: '12px', textDecoration: 'none', color: 'inherit', transition: 'opacity 0.2s' }}
                      className="hover-opacity"
                    >
                      {rel.posterPath ? (
                        <img 
                          src={rel.posterPath} 
                          alt={rel.title} 
                          style={{ width: '40px', aspectRatio: '2/3', borderRadius: '4px', objectFit: 'cover', border: '1px solid var(--border-light)' }} 
                        />
                      ) : (
                        <div style={{ width: '40px', aspectRatio: '2/3', borderRadius: '4px', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Film size={14} style={{ opacity: 0.2 }} />
                        </div>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-bright)', marginBottom: '3px', lineHeight: '1.2' }}>{rel.title}</h4>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rel.composer || 'Soundtracks'}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>

        </div>
      </main>

      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        message="Create a free member account or sign in to instantly download the full album ZIP!"
      />
    </div>
  );
}
