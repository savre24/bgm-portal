'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Play, 
  Pause, 
  Download, 
  Music, 
  ArrowLeft, 
  Clock, 
  CheckCircle,
  Film
} from 'lucide-react';
import { useAudio } from '@/components/AudioContext';
import styles from '@/styles/public.module.css';

export default function DownloadClient({
  track,
  album,
  adsenseEnabled,
  adsensePubId,
  adsenseDownloadAd
}) {
  const { currentTrack, isPlaying, playTrack } = useAudio();
  const [timer, setTimer] = useState(5);
  const [downloadReady, setDownloadReady] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Initialize AdSense push once mounted
  useEffect(() => {
    if (adsenseEnabled && adsensePubId && adsenseDownloadAd) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (err) {
        console.warn('AdSense push warning:', err);
      }
    }
  }, [adsenseEnabled, adsensePubId, adsenseDownloadAd]);

  // Countdown timer logic
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setDownloadReady(true);
    }
  }, [timer]);

  // Process and trigger download file
  async function triggerDownload() {
    setDownloading(true);

    try {
      // 1. Increment download metrics in SQLite asynchronously
      await fetch(`/api/admin/tracks/increment?action=download&id=${track.id}`, { method: 'POST' });
      
      // 2. Trigger browser download directly
      const link = document.createElement('a');
      link.href = track.filePath;
      
      // Sanitized fileName
      const downloadName = `${track.title.replace(/\s+/g, '_')}_bgm_ringtone.mp3`;
      link.setAttribute('download', downloadName);
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Trigger download error:', err);
    } finally {
      setDownloading(false);
    }
  }

  const isCurrentPlaying = currentTrack?.id === track.id && isPlaying;

  return (
    <div className={styles.main} style={{ marginTop: '110px' }}>
      
      {/* Back Button */}
      {album && (
        <Link href={`/albums/${album.slug}`} className="btn-secondary" style={{ display: 'inline-flex', gap: '8px', padding: '8px 16px', fontSize: '0.85rem', marginBottom: '28px' }}>
          <ArrowLeft size={16} />
          <span>Back to Album: {album.title}</span>
        </Link>
      )}

      {/* Main Download Board Card */}
      <section className={`${styles.downloadContainer} glass-panel`}>
        
        {/* Album Header Title */}
        <div style={{ marginBottom: '32px' }}>
          <div className={styles.movieMetaPill} style={{ display: 'inline-flex', margin: '0 auto 12px' }}>
            Ringtone Download
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
            {track.title}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Soundtrack from the movie: <strong>{album?.title || 'Unknown Album'}</strong>
          </p>
        </div>

        {/* Dynamic Countdown Circle Indicator */}
        {!downloadReady ? (
          <div className={styles.timerCircle} style={{ borderColor: 'var(--accent-primary)' }}>
            <div className={styles.timerVal}>{timer}</div>
            <div style={{ position: 'absolute', bottom: '-24px', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} />
              <span>Preparing Link...</span>
            </div>
          </div>
        ) : (
          <div className={styles.timerCircle} style={{ borderColor: 'var(--success)', boxShadow: '0 0 30px rgba(16, 185, 129, 0.2)' }}>
            <CheckCircle size={48} style={{ color: 'var(--success)' }} />
            <div style={{ position: 'absolute', bottom: '-24px', fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600 }}>
              Link Secure & Ready!
            </div>
          </div>
        )}

        {/* Inline play preview panel so user can listen while they wait */}
        <div className="glass-panel" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button 
              onClick={() => playTrack(track, album)} 
              className={styles.playBtn}
              style={{ margin: 0 }}
            >
              {isCurrentPlaying ? <Pause size={15} /> : <Play size={15} style={{ marginLeft: '1px' }} />}
            </button>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Listen to Preview</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Duration: {track.duration} seconds</div>
            </div>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {(track.fileSize / (1024 * 1024)).toFixed(2)} MB
          </span>
        </div>

        {/* Dynamic Action Trigger: Countdown Timer or Download Button */}
        <div style={{ minHeight: '60px' }}>
          {downloadReady ? (
            <button 
              onClick={triggerDownload} 
              className="btn-primary" 
              style={{ width: '100%', padding: '16px', fontSize: '1.1rem', gap: '8px', boxShadow: '0 8px 30px rgba(139, 92, 246, 0.4)', animation: 'pulseGlow 2s infinite ease-in-out' }}
              disabled={downloading}
            >
              <Download size={20} />
              <span>{downloading ? 'Downloading Track...' : 'Download BGM Ringtone'}</span>
            </button>
          ) : (
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '10px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Securing download link, please stand by...
            </div>
          )}
        </div>

        {/* AdSense Countdown Page Banner Unit */}
        {adsenseEnabled && adsensePubId && adsenseDownloadAd && (
          <div className={styles.adsenseBanner} style={{ marginTop: '40px', marginBottom: 0 }}>
            <ins 
              className="adsbygoogle"
              style={{ display: 'block', width: '100%' }}
              data-ad-client={adsensePubId}
              data-ad-slot={adsenseDownloadAd}
              data-ad-format="horizontal"
            />
          </div>
        )}

      </section>
    </div>
  );
}
