'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Film, 
  Search, 
  Plus, 
  Trash2, 
  UploadCloud, 
  ListMusic, 
  FolderPlus,
  AlertTriangle
} from 'lucide-react';
import styles from '@/styles/admin.module.css';

export default function AdminAlbums() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('manage'); // 'manage' or 'import'
  const [categories, setCategories] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  // TMDB Importer State
  const [tmdbQuery, setTmdbQuery] = useState('');
  const [tmdbResults, setTmdbResults] = useState([]);
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [tmdbError, setTmdbError] = useState('');

  // Custom API Messages
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Initial Fetches
  async function loadInitialData() {
    try {
      const catRes = await fetch('/api/admin/categories');
      const albRes = await fetch('/api/admin/albums');
      if (catRes.ok && albRes.ok) {
        const catData = await catRes.json();
        const albData = await albRes.json();
        setCategories(catData);
        setAlbums(albData);
        if (catData.length > 0) {
          setSelectedCategoryId(catData[0].id);
        }
      }
    } catch (err) {
      console.error('Error loading admin page data:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  // ----------------------------------------------------
  // TMDB Importer Actions
  // ----------------------------------------------------
  async function searchTmdb(e) {
    e.preventDefault();
    if (!tmdbQuery.trim()) return;
    
    setTmdbError('');
    setSelectedMovie(null);
    setTmdbLoading(true);
 
    try {
      const res = await fetch(`/api/admin/tmdb?action=search&query=${encodeURIComponent(tmdbQuery)}`);
      const data = await res.json();
      
      if (res.ok) {
        setTmdbResults(data);
        if (data.length === 0) {
          setTmdbError('No movies found with that title.');
        }
      } else {
        setTmdbError(data.error || 'Failed to search TMDB.');
      }
    } catch (err) {
      setTmdbError('Network error occurred.');
    } finally {
      setTmdbLoading(false);
    }
  }

  async function selectMovieForPreview(id) {
    setTmdbError('');
    setTmdbLoading(true);
    setSelectedMovie(null);

    try {
      const res = await fetch(`/api/admin/tmdb?action=details&tmdbId=${id}`);
      const data = await res.json();
      if (res.ok) {
        setSelectedMovie(data);
      } else {
        setTmdbError(data.error || 'Failed to retrieve movie details.');
      }
    } catch (err) {
      setTmdbError('Error fetching detailed information.');
    } finally {
      setTmdbLoading(false);
    }
  }

  async function handleImportAlbum() {
    if (!selectedMovie || !selectedCategoryId) return;
    
    setTmdbError('');
    setImportLoading(true);

    try {
      const res = await fetch('/api/admin/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: selectedMovie.title,
          description: selectedMovie.overview,
          categoryId: selectedCategoryId,
          tmdbId: selectedMovie.tmdbId,
          releaseDate: selectedMovie.releaseDate,
          posterPath: selectedMovie.posterPath,
          backdropPath: selectedMovie.backdropPath,
          director: selectedMovie.director,
          composer: selectedMovie.composer,
          cast: selectedMovie.cast
        })
      });

      const data = await res.json();

      if (res.ok) {
        setSuccessMsg(`Successfully imported album "${data.title}"!`);
        setSelectedMovie(null);
        setTmdbResults([]);
        setTmdbQuery('');
        setActiveTab('manage');
        loadInitialData(); // refresh albums list
      } else {
        setTmdbError(data.error || 'Failed to import album.');
      }
    } catch (err) {
      setTmdbError('Failed to upload album record.');
    } finally {
      setImportLoading(false);
    }
  }

  // ----------------------------------------------------
  // Album CRUD Actions
  // ----------------------------------------------------
  async function handleDeleteAlbum(id, title) {
    if (!confirm(`Are you sure you want to delete album "${title}"?\nWARNING: This will permanently delete ALL ringtones in this album from disk!`)) return;

    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch(`/api/admin/albums?id=${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setSuccessMsg(`Successfully deleted album "${title}"!`);
        loadInitialData(); // reload
      } else {
        const data = await res.json();
        setErrorMsg(data.error || 'Failed to delete album.');
      }
    } catch (err) {
      setErrorMsg('Network connectivity error.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      
      {/* Top Banner Header */}
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Movie Soundtrack Albums</h1>
          <p className={styles.subtitle}>List your albums, import detail worksheets from TMDB, or upload ringtone sound bites.</p>
        </div>
        <button 
          className="btn-primary" 
          onClick={() => setActiveTab(activeTab === 'manage' ? 'import' : 'manage')}
        >
          {activeTab === 'manage' ? <Plus size={18} /> : <ListMusic size={18} />}
          <span>{activeTab === 'manage' ? 'Import Movie Cover' : 'Manage Albums'}</span>
        </button>
      </header>

      {/* Action Messages */}
      {successMsg && (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent-success)', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ color: 'var(--accent-success)' }}>✓</div>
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

      {/* ----------------------------------------------------
          TAB 1: MANAGE ALBUMS LIST VIEW
          ---------------------------------------------------- */}
      {activeTab === 'manage' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              <div className="wave-container" style={{ justifyContent: 'center' }}>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
              </div>
            </div>
          ) : albums.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
              <Film size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
              <h3>No Soundtrack Albums Found</h3>
              <p style={{ marginTop: '8px', marginBottom: '20px' }}>To start uploading ringtones, first import a movie cover sheet from TMDB!</p>
              <button className="btn-primary" onClick={() => setActiveTab('import')} style={{ margin: '0 auto' }}>
                <Plus size={18} />
                <span>Import from TMDB</span>
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>Cover</th>
                    <th>Movie Details</th>
                    <th>Category</th>
                    <th>Release</th>
                    <th style={{ textAlign: 'center' }}>Tracks</th>
                    <th style={{ width: '220px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {albums.map(album => (
                    <tr key={album.id}>
                      <td>
                        {album.posterPath ? (
                          <img 
                            src={album.posterPath} 
                            alt={album.title} 
                            style={{ width: '56px', aspectRatio: '2/3', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-light)' }} 
                          />
                        ) : (
                          <div style={{ width: '56px', aspectRatio: '2/3', borderRadius: '6px', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Film size={18} style={{ opacity: 0.2 }} />
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-bright)', marginBottom: '4px' }}>
                          {album.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {album.composer && <span>Composer: <strong>{album.composer}</strong> </span>}
                          {album.director && <span>• Director: <strong>{album.director}</strong></span>}
                        </div>
                      </td>
                      <td>
                        <span className={styles.badge}>{album.category.name}</span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        {album.releaseDate || 'N/A'}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>
                        {album._count.tracks}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button 
                            className="btn-primary" 
                            style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '6px' }}
                            onClick={() => router.push(`/admin/albums/${album.id}`)}
                          >
                            <UploadCloud size={14} />
                            <span>Upload Ringtones</span>
                          </button>
                          <button 
                            className={styles.removeFile}
                            style={{ padding: '6px 8px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)' }}
                            onClick={() => handleDeleteAlbum(album.id, album.title)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ----------------------------------------------------
          TAB 2: IMPORT COVER FROM TMDB WORKSPACE
          ---------------------------------------------------- */}
      {activeTab === 'import' && (
        <section className="tmdbGrid">
          
          {/* Left Side: TMDB Search Console */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <h3 className={styles.panelTitle} style={{ marginBottom: '16px' }}>Import Movie Cover</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Search for any movie title in TMDB's worldwide registry to auto-import backdrop assets, directors, casts, and composers!
            </p>

            <form onSubmit={searchTmdb} style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '28px' }}>
              <div style={{ position: 'relative', flexGrow: 1 }}>
                <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Enter movie name (e.g. Interstellar, Jailer)..." 
                  value={tmdbQuery}
                  onChange={e => setTmdbQuery(e.target.value)}
                  style={{ paddingLeft: '44px', width: '100%', margin: 0 }}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ padding: '14px 28px', fontSize: '0.9rem', flexShrink: 0 }} disabled={tmdbLoading}>
                <span>{tmdbLoading ? 'Searching...' : 'Search TMDB'}</span>
              </button>
            </form>

            {tmdbError && <p style={{ color: 'var(--accent-error)', fontSize: '0.85rem', marginBottom: '16px' }}>{tmdbError}</p>}

            {/* Results Grid List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '420px', overflowY: 'auto', paddingRight: '8px' }}>
              {tmdbResults.map(movie => (
                <div 
                  key={movie.id} 
                  className={`${styles.movieResultItem} glass-panel`}
                  style={{ border: selectedMovie?.tmdbId === String(movie.id) ? '1px solid var(--accent-primary)' : '' }}
                  onClick={() => selectMovieForPreview(movie.id)}
                >
                  {movie.poster_path ? (
                    <img 
                      src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} 
                      alt={movie.title} 
                      style={{ width: '48px', height: '72px', borderRadius: '4px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ width: '48px', height: '72px', background: 'var(--bg-tertiary)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Film size={20} style={{ opacity: 0.2 }} />
                    </div>
                  )}
                  <div>
                    <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-bright)' }}>{movie.title}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Released: {movie.release_date || 'Unknown'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side: TMDB Detail Pre-Inspector Sheet */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <h3 className={styles.panelTitle} style={{ marginBottom: '20px' }}>Movie Import Worksheet</h3>
            
            {tmdbLoading && !selectedMovie ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <div className="wave-container" style={{ justifyContent: 'center' }}>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                </div>
              </div>
            ) : !selectedMovie ? (
              <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                <Film size={40} style={{ margin: '0 auto 12px', opacity: 0.2 }} />
                <p>Select a movie search result on the left to inspect its meta worksheet before completing the import.</p>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
                  {selectedMovie.posterPath ? (
                    <img 
                      src={selectedMovie.posterPath} 
                      alt={selectedMovie.title} 
                      style={{ width: '100px', borderRadius: '8px', border: '1px solid var(--border-light)', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }} 
                    />
                  ) : (
                    <div style={{ width: '100px', height: '150px', background: 'var(--bg-tertiary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Film size={24} style={{ opacity: 0.2 }} />
                    </div>
                  )}
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-bright)' }}>{selectedMovie.title}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '6px' }}>Year: {selectedMovie.releaseDate || 'N/A'}</p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>Director: {selectedMovie.director || 'N/A'}</p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>Music Composer: <strong>{selectedMovie.composer || 'N/A'}</strong></p>
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label className="input-label">Movie Overview</label>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                    {selectedMovie.overview || 'No synopsis available.'}
                  </p>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label className="input-label">Cast Stars</label>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedMovie.cast || 'N/A'}</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                  <div>
                    <label className="input-label">Select Category Link</label>
                    <select 
                      className="input-field" 
                      value={selectedCategoryId} 
                      onChange={e => setSelectedCategoryId(e.target.value)}
                      style={{ width: '100%', margin: 0 }}
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <button 
                    className="btn-primary" 
                    style={{ width: '100%', padding: '12px' }}
                    onClick={handleImportAlbum}
                    disabled={importLoading}
                  >
                    <FolderPlus size={18} />
                    <span>{importLoading ? 'Importing Details...' : 'Complete Import & Link'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </section>
      )}

    </div>
  );
}
