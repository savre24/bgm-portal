'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Film, 
  Trash2, 
  UploadCloud, 
  ListMusic, 
  X, 
  Play,
  Pause,
  ArrowLeft,
  AlertTriangle
} from 'lucide-react';
import styles from '@/styles/admin.module.css';

export default function ManageRingtonesPage({ params }) {
  const router = useRouter();
  const { id: albumId } = use(params);

  // Core Data State
  const [album, setAlbum] = useState(null);
  const [albumTracks, setAlbumTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tracksLoading, setTracksLoading] = useState(false);

  // File ZIP settings State
  const [zipUrl, setZipUrl] = useState('');
  const [zipDetails, setZipDetails] = useState('');
  const [zipSaving, setZipSaving] = useState(false);

  // File Upload State
  const [uploadFiles, setUploadFiles] = useState([]);
  const [uploadLoading, setUploadLoading] = useState(false);

  // Audio Preview State
  const [previewTrackId, setPreviewTrackId] = useState(null);
  const [audioObj, setAudioObj] = useState(null);

  // Status Alerts
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch album metadata and its soundtracks
  async function loadAlbumAndTracks() {
    try {
      const albumRes = await fetch(`/api/admin/albums?id=${albumId}`);
      const tracksRes = await fetch(`/api/admin/tracks?albumId=${albumId}`);

      if (albumRes.ok && tracksRes.ok) {
        const albumData = await albumRes.json();
        const tracksData = await tracksRes.json();
        setAlbum(albumData);
        setAlbumTracks(tracksData);
        setZipUrl(albumData.zipUrl || '');
        setZipDetails(albumData.zipDetails || '');
      } else {
        setErrorMsg('Failed to load movie soundtrack assets.');
      }
    } catch (err) {
      console.error('Error fetching tracks:', err);
      setErrorMsg('Network connection error.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveZipSettings(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setZipSaving(true);

    try {
      const res = await fetch('/api/admin/albums', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: albumId,
          zipUrl,
          zipDetails
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg('Successfully saved album ZIP download settings!');
        setAlbum(prev => ({ ...prev, zipUrl: data.zipUrl, zipDetails: data.zipDetails }));
      } else {
        setErrorMsg(data.error || 'Failed to save ZIP settings.');
      }
    } catch (err) {
      setErrorMsg('Network error while saving settings.');
    } finally {
      setZipSaving(false);
    }
  }

  useEffect(() => {
    loadAlbumAndTracks();
  }, [albumId]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioObj) {
        audioObj.pause();
      }
    };
  }, [audioObj]);

  // ----------------------------------------------------
  // Audio Player Preview
  // ----------------------------------------------------
  function togglePreview(track) {
    if (previewTrackId === track.id) {
      audioObj.pause();
      setPreviewTrackId(null);
      setAudioObj(null);
    } else {
      if (audioObj) {
        audioObj.pause();
      }
      const audio = new Audio(track.filePath);
      audio.play();
      setAudioObj(audio);
      setPreviewTrackId(track.id);
      audio.onended = () => {
        setPreviewTrackId(null);
        setAudioObj(null);
      };
    }
  }

  // ----------------------------------------------------
  // Tracks & Upload Actions
  // ----------------------------------------------------
  function handleFileChange(e) {
    const files = Array.from(e.target.files);
    setUploadFiles(prev => [...prev, ...files]);
  }

  function removeFileFromUploadList(index) {
    setUploadFiles(prev => prev.filter((_, i) => i !== index));
  }

  async function handleUploadTracks(e) {
    e.preventDefault();
    if (uploadFiles.length === 0 || !album) return;

    setErrorMsg('');
    setSuccessMsg('');
    setUploadLoading(true);

    const formData = new FormData();
    formData.append('albumId', album.id);
    uploadFiles.forEach(file => {
      formData.append('files', file);
    });

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        setSuccessMsg(data.message || 'Ringtones uploaded and extracted successfully!');
        setUploadFiles([]);
        
        // Reload playlist
        setTracksLoading(true);
        const tracksRes = await fetch(`/api/admin/tracks?albumId=${album.id}`);
        if (tracksRes.ok) {
          const tracks = await tracksRes.json();
          setAlbumTracks(tracks);
        }
      } else {
        setErrorMsg(data.error || 'Upload failed.');
      }
    } catch (err) {
      setErrorMsg('Error posting upload multipart payload.');
    } finally {
      setUploadLoading(false);
      setTracksLoading(false);
    }
  }

  async function handleDeleteTrack(trackId, title) {
    if (!confirm(`Are you sure you want to delete track "${title}"?`)) return;

    setErrorMsg('');
    setSuccessMsg('');
    setTracksLoading(true);

    try {
      const res = await fetch(`/api/admin/tracks?id=${trackId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setSuccessMsg(`Deleted track "${title}"!`);
        
        // Reload playlist
        const tracksRes = await fetch(`/api/admin/tracks?albumId=${album.id}`);
        if (tracksRes.ok) {
          const tracks = await tracksRes.json();
          setAlbumTracks(tracks);
        }
      } else {
        const data = await res.json();
        setErrorMsg(data.error || 'Failed to delete track.');
      }
    } catch (err) {
      setErrorMsg('Network link error.');
    } finally {
      setTracksLoading(false);
    }
  }

  if (loading) {
    return (
      <div className={styles.container} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div className="wave-container">
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
          <div className="wave-bar"></div>
        </div>
      </div>
    );
  }

  if (!album) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
          <AlertTriangle size={48} style={{ color: 'var(--accent-error)', margin: '0 auto 16px' }} />
          <h2>Album Not Found</h2>
          <p style={{ margin: '12px 0 24px', color: 'var(--text-muted)' }}>The requested movie soundtrack cover does not exist in the database.</p>
          <button className="btn-secondary" onClick={() => router.push('/admin/albums')}>
            <ArrowLeft size={16} />
            <span>Back to Albums</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      
      {/* Back Button */}
      <div style={{ marginBottom: '20px' }}>
        <button 
          className="btn-secondary" 
          style={{ padding: '8px 16px', fontSize: '0.85rem', gap: '8px' }} 
          onClick={() => router.push('/admin/albums')}
        >
          <ArrowLeft size={16} />
          <span>Back to Albums</span>
        </button>
      </div>

      {/* Header Metadata Cover info */}
      <header className="glass-panel" style={{ padding: '24px', marginBottom: '28px', display: 'flex', gap: '24px', alignItems: 'center' }}>
        {album.posterPath ? (
          <img 
            src={album.posterPath} 
            alt={album.title} 
            style={{ width: '80px', aspectRatio: '2/3', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-light)' }} 
          />
        ) : (
          <div style={{ width: '80px', aspectRatio: '2/3', borderRadius: '6px', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Film size={24} style={{ opacity: 0.2 }} />
          </div>
        )}
        <div>
          <span className={styles.badge} style={{ fontSize: '0.75rem', marginBottom: '8px' }}>{album.category.name}</span>
          <h1 className={styles.title} style={{ fontSize: '1.75rem', fontWeight: 800 }}>{album.title} Ringtones</h1>
          <p className={styles.subtitle} style={{ marginTop: '4px' }}>
            Composer: <strong>{album.composer || 'N/A'}</strong> | Director: <strong>{album.director || 'N/A'}</strong>
          </p>
        </div>
      </header>

      {/* Alert Notifications */}
      {successMsg && (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent-success)', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ color: 'var(--accent-success)', fontWeight: 'bold' }}>✓</div>
          <div style={{ fontWeight: 500 }}>{successMsg}</div>
          <button style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setSuccessMsg('')}>✕</button>
        </div>
      )}

      {errorMsg && (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent-error)', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <AlertTriangle size={18} style={{ color: 'var(--accent-error)' }} />
          <div style={{ fontWeight: 500, color: 'var(--accent-error)' }}>{errorMsg}</div>
          <button style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setErrorMsg('')}>✕</button>
        </div>
      )}

      {/* Workspace Grids */}
      <section className="tmdbGrid">
        
        {/* Left Side: Playlist Manager */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '20px' }}>Soundtrack Ringtones ({albumTracks.length})</h3>

          {tracksLoading ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              <div className="wave-container" style={{ justifyContent: 'center' }}>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
              </div>
            </div>
          ) : albumTracks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
              <ListMusic size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <p>No tracks uploaded under this cover yet.</p>
              <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>Use the dropzone on the right to upload MP3s or extract ZIPs!</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>Play</th>
                    <th>Track Title</th>
                    <th>File Size</th>
                    <th style={{ textAlign: 'center' }}>Plays</th>
                    <th style={{ textAlign: 'center' }}>Downloads</th>
                    <th style={{ width: '60px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {albumTracks.map(track => {
                    const isPlaying = previewTrackId === track.id;
                    return (
                      <tr key={track.id}>
                        <td>
                          <button 
                            className="btn-primary" 
                            style={{ width: '28px', height: '28px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            onClick={() => togglePreview(track)}
                          >
                            {isPlaying ? <Pause size={12} /> : <Play size={12} style={{ marginLeft: '1px' }} />}
                          </button>
                        </td>
                        <td style={{ fontWeight: 500, color: 'var(--text-bright)' }}>{track.title}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          {(track.fileSize / (1024 * 1024)).toFixed(2)} MB
                        </td>
                        <td style={{ textAlign: 'center' }}>{track.playCount}</td>
                        <td style={{ textAlign: 'center' }}>{track.downloadCount}</td>
                        <td style={{ textAlign: 'center' }}>
                          <button 
                            onClick={() => handleDeleteTrack(track.id, track.title)}
                            className={styles.removeFile}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Side: Uploader Widget */}
        <div className="glass-panel" style={{ padding: '28px', height: 'fit-content' }}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '16px' }}>Upload Soundtrack Files</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Ringtones will be attached to this movie. Uploading a **ZIP** will automatically extract all internal audio files into separate tracks!
          </p>
          
          <form onSubmit={handleUploadTracks}>
            {/* Dropzone */}
            <label className={styles.dropzone}>
              <UploadCloud size={48} className={styles.logoAccent} />
              <div>
                <h4 style={{ fontWeight: 600, marginBottom: '4px' }}>Click to select files</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Supports single/multiple **.mp3** or a **.zip** file</p>
              </div>
              <input 
                type="file" 
                multiple 
                accept=".mp3,.zip" 
                onChange={handleFileChange} 
                style={{ display: 'none' }}
                disabled={uploadLoading}
              />
            </label>

            {/* Selected files list */}
            {uploadFiles.length > 0 && (
              <div className={styles.fileList} style={{ marginTop: '20px' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '10px' }}>Files queued ({uploadFiles.length}):</h4>
                <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {uploadFiles.map((file, idx) => (
                    <div key={idx} className={styles.fileItem}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '80%', fontSize: '0.85rem' }}>
                        {file.name}
                      </span>
                      <button 
                        type="button" 
                        className={styles.removeFile} 
                        onClick={() => removeFileFromUploadList(idx)}
                        disabled={uploadLoading}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ width: '100%' }}
                  disabled={uploadLoading}
                >
                  {uploadLoading ? 'Extracting & Saving...' : 'Submit Uploads'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Full Album ZIP Download Link Settings Panel */}
        <div className="glass-panel" style={{ padding: '28px', height: 'fit-content', marginTop: '24px' }}>
          <h3 className={styles.panelTitle} style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UploadCloud className={styles.logoAccent} size={20} />
            <span>Full Album ZIP Settings</span>
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Enter a Google Drive ZIP download link or manually specify a link to a 3rd-party download server. Public users must be logged in to download the file.
          </p>

          <form onSubmit={handleSaveZipSettings} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label className={styles.label} style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                Full Album ZIP URL (GDrive / 3rd Party)
              </label>
              <input 
                type="url" 
                className={styles.input} 
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                placeholder="https://drive.google.com/file/d/... or 3rd-party URL"
                value={zipUrl}
                onChange={(e) => setZipUrl(e.target.value)}
              />
            </div>

            <div>
              <label className={styles.label} style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                File Details & Description
              </label>
              <input 
                type="text" 
                className={styles.input} 
                style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                placeholder="e.g. Size: 152MB | Quality: 320kbps MP3 | Tracks: 12"
                value={zipDetails}
                onChange={(e) => setZipDetails(e.target.value)}
              />
            </div>

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '8px' }}
              disabled={zipSaving}
            >
              {zipSaving ? 'Saving Settings...' : 'Save ZIP Settings'}
            </button>
          </form>
        </div>

      </section>

    </div>
  );
}
