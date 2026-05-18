'use client';

import { useEffect, useState } from 'react';
import { Settings, Save, UploadCloud, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';
import styles from '@/styles/admin.module.css';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    site_title: 'BGM Ringtones',
    adsense_enabled: 'false',
    adsense_pub_id: '',
    adsense_header_ad: '',
    adsense_sidebar_ad: '',
    adsense_download_ad: '',
    site_logo: '',
    tmdb_api_key: ''
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch current settings
  async function fetchSettings() {
    try {
      const res = await fetch('/api/admin/settings');
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        if (data.site_logo) {
          setLogoPreview(data.site_logo);
        }
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
      setError('Could not establish database connection for settings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSettings();
  }, []);

  function handleInputChange(e) {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  }

  function handleLogoChange(e) {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaveLoading(true);

    try {
      const formData = new FormData();
      
      // Append all textual settings
      Object.entries(settings).forEach(([key, value]) => {
        if (key !== 'site_logo') {
          formData.append(key, value || '');
        }
      });

      // Append logo file if changed
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('System configurations updated successfully!');
        if (data.logoUrl) {
          setSettings(prev => ({ ...prev, site_logo: data.logoUrl }));
          setLogoPreview(data.logoUrl);
          setLogoFile(null);
        }
        fetchSettings(); // reload
      } else {
        setError(data.error || 'Failed to save settings.');
      }
    } catch (err) {
      setError('A connection timeout occurred while updating config.');
    } finally {
      setSaveLoading(false);
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '12px' }}>
        <div className="wave-container">
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading system preferences...</p>
      </div>
    );
  }

  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>System Settings</h1>
        <p className={styles.subtitle}>Configure branding, TMDB connections, and Google AdSense monetization</p>
      </header>

      {error && (
        <div style={{ display: 'flex', gap: '8px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: 'var(--error)', fontSize: '0.9rem', marginBottom: '24px' }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div style={{ display: 'flex', gap: '8px', padding: '12px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px', color: 'var(--success)', fontSize: '0.9rem', marginBottom: '24px' }}>
          <CheckCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div className={styles.tmdbGrid}>
          
          {/* General Branding */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <h2 className={styles.panelTitle} style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={20} className={styles.logoAccent} />
              <span>General Configurations</span>
            </h2>

            <div className={styles.formGroup}>
              <label className="input-label">Website Title</label>
              <input 
                type="text" 
                name="site_title"
                className="input-field" 
                value={settings.site_title}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className={styles.formGroup} style={{ marginTop: '24px' }}>
              <label className="input-label">Custom Site Logo</label>
              <div className={styles.logoPreviewGroup}>
                <div className={styles.logoPreview}>
                  {logoPreview ? (
                    <img src={logoPreview} alt="Site Logo" />
                  ) : (
                    <UploadCloud size={24} style={{ opacity: 0.2 }} />
                  )}
                </div>
                <div>
                  <label className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', gap: '8px' }}>
                    <UploadCloud size={16} />
                    <span>Upload Logo Image</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleLogoChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                    Supported formats: PNG, SVG, JPG. Displays in header and footer.
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.formGroup} style={{ borderTop: '1px solid var(--border-light)', paddingTop: '24px', marginTop: '24px' }}>
              <label className="input-label">TMDB API Read Access Token</label>
              <input 
                type="password" 
                name="tmdb_api_key"
                className="input-field" 
                placeholder="Bearer v3 Token"
                value={settings.tmdb_api_key}
                onChange={handleInputChange}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                Used for movie cover art lookup, artist/crew cataloging, and auto-tagging.
              </p>
            </div>
          </div>

          {/* AdSense Settings */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <h2 className={styles.panelTitle} style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={20} style={{ color: '#f59e0b' }} />
              <span>Google AdSense Monetization</span>
            </h2>

            <div className={styles.formGroup}>
              <label className="input-label">AdSense Status</label>
              <select 
                name="adsense_enabled"
                className="input-field" 
                value={settings.adsense_enabled}
                onChange={handleInputChange}
                style={{ background: 'var(--bg-tertiary)' }}
              >
                <option value="false">Disabled</option>
                <option value="true">Enabled (Insert Scripts)</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className="input-label">AdSense Publisher ID (pub-xxxxxxxxxxxx)</label>
              <input 
                type="text" 
                name="adsense_pub_id"
                className="input-field" 
                placeholder="e.g. ca-pub-1234567890123456"
                value={settings.adsense_pub_id}
                onChange={handleInputChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label className="input-label">Header Banner Ad Unit Slot ID</label>
              <input 
                type="text" 
                name="adsense_header_ad"
                className="input-field" 
                placeholder="e.g. 9876543210"
                value={settings.adsense_header_ad}
                onChange={handleInputChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label className="input-label">Sidebar Ad Unit Slot ID</label>
              <input 
                type="text" 
                name="adsense_sidebar_ad"
                className="input-field" 
                placeholder="e.g. 1234567890"
                value={settings.adsense_sidebar_ad}
                onChange={handleInputChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label className="input-label">Download Countdown Page Ad Unit Slot ID</label>
              <input 
                type="text" 
                name="adsense_download_ad"
                className="input-field" 
                placeholder="e.g. 5556667777"
                value={settings.adsense_download_ad}
                onChange={handleInputChange}
              />
            </div>
          </div>

        </div>

        <button 
          type="submit" 
          className="btn-primary" 
          style={{ alignSelf: 'flex-start', padding: '12px 24px' }}
          disabled={saveLoading}
        >
          <Save size={20} />
          <span>{saveLoading ? 'Updating System...' : 'Save Configurations'}</span>
        </button>
      </form>
    </div>
  );
}
