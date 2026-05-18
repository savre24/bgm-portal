'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Music, ShieldAlert, KeyRound } from 'lucide-react';
import styles from '@/styles/admin.module.css';

export default function SetupWizard() {
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tmdbApiKey, setTmdbApiKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function checkSetup() {
      try {
        const res = await fetch('/api/admin/setup');
        const data = await res.json();
        if (data.exists) {
          router.push('/admin/login');
        } else {
          setChecking(false);
        }
      } catch (err) {
        console.error('Setup check failed:', err);
      }
    }
    checkSetup();
  }, [router]);

  async function handleSetup(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Username and password are required.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, tmdbApiKey }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/admin');
      } else {
        setError(data.error || 'Setup failed.');
      }
    } catch (err) {
      setError('Network error occurred.');
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className={styles.authContainer}>
        <div className="wave-container">
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.authContainer}>
      <div className={`${styles.authCard} glass-panel`}>
        <div className={styles.authLogo}>
          <Music className={styles.logoAccent} size={40} style={{ margin: '0 auto 12px', display: 'block' }} />
          <span>BGM <span className={styles.logoAccent}>Setup</span></span>
        </div>

        <h2 className={styles.authTitle}>Initialize Studio</h2>
        <p className={styles.authDesc}>
          Set up your master administrator credentials and link TMDB to start importing movie soundtracks instantly.
        </p>

        {error && (
          <div style={{ display: 'flex', gap: '8px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: 'var(--error)', fontSize: '0.85rem', marginBottom: '20px' }}>
            <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSetup}>
          <div className={styles.formGroup}>
            <label className="input-label">Admin Username</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. admin" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label className="input-label">Admin Password</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="Minimum 6 characters" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup} style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px', marginTop: '20px' }}>
            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <KeyRound size={14} className={styles.logoAccent} />
              <span>TMDB Read Access API Key (Optional)</span>
            </label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="Bearer Token or standard API v3 Key" 
              value={tmdbApiKey}
              onChange={e => setTmdbApiKey(e.target.value)}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
              Needed to automatically import cover art, casts, composers, and directors.
            </p>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', marginTop: '12px' }}
            disabled={loading}
          >
            {loading ? 'Configuring site...' : 'Initialize Site'}
          </button>
        </form>
      </div>
    </div>
  );
}
