'use client';

import { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Music } from 'lucide-react';
import { useAudio } from './AudioContext';
import styles from '@/styles/public.module.css';

export default function AudioPlayer() {
  const {
    currentTrack,
    currentAlbum,
    isPlaying,
    duration,
    currentTime,
    volume,
    setVolume,
    togglePlay,
    seekTo
  } = useAudio();

  const [muted, setMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(0.8);

  if (!currentTrack) return null;

  // Format seconds to mm:ss
  function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  function handleProgressBarClick(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickPercent = clickX / rect.width;
    seekTo(clickPercent * duration);
  }

  function handleMuteToggle() {
    if (muted) {
      setVolume(prevVolume);
      setMuted(false);
    } else {
      setPrevVolume(volume);
      setVolume(0);
      setMuted(true);
    }
  }

  return (
    <div className={styles.player}>
      {/* Track & Album Details */}
      <div className={styles.playerMeta}>
        {currentAlbum?.posterPath ? (
          <img src={currentAlbum.posterPath} alt={currentAlbum.title} className={styles.playerPoster} />
        ) : (
          <div className={styles.playerPoster} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-tertiary)' }}>
            <Music size={18} style={{ opacity: 0.3 }} />
          </div>
        )}
        <div style={{ overflow: 'hidden' }}>
          <div className={styles.playerTitle} title={currentTrack.title}>{currentTrack.title}</div>
          <div className={styles.playerAlbum}>{currentAlbum?.title || 'Single track'}</div>
        </div>
      </div>

      {/* Main Playback Bar Controls */}
      <div className={styles.playerControls}>
        <div className={styles.playerBarGroup}>
          <button 
            onClick={togglePlay} 
            className="btn-primary" 
            style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: '2px' }} />}
          </button>
          
          <span className={styles.playerTime}>{formatTime(currentTime)}</span>
          
          <div className={styles.progressBar} onClick={handleProgressBarClick}>
            <div className={styles.progressFill} style={{ width: `${progressPercent}%` }}></div>
            <div className={styles.progressThumb} style={{ left: `${progressPercent}%` }}></div>
          </div>

          <span className={styles.playerTime}>{formatTime(duration || currentTrack.duration)}</span>
        </div>
      </div>

      {/* Side Audio Controls */}
      <div className={styles.playerSideControls}>
        <button 
          onClick={handleMuteToggle}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
        >
          {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.05" 
          value={muted ? 0 : volume}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            setVolume(val);
            if (val > 0) setMuted(false);
          }}
          style={{ 
            width: '70px', 
            accentColor: 'var(--accent-primary)',
            cursor: 'pointer',
            height: '4px',
            borderRadius: '2px',
            background: 'rgba(255, 255, 255, 0.15)'
          }}
        />
      </div>
    </div>
  );
}
