'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, FolderKanban, AlertCircle } from 'lucide-react';
import styles from '@/styles/admin.module.css';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch categories
  async function fetchCategories() {
    try {
      const res = await fetch('/api/admin/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  // Create Category
  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitLoading(true);

    if (!newCategoryName.trim()) {
      setError('Category name cannot be empty.');
      setSubmitLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(`Successfully added category "${data.name}"!`);
        setNewCategoryName('');
        fetchCategories(); // reload list
      } else {
        setError(data.error || 'Failed to create category.');
      }
    } catch (err) {
      setError('Connection error occurred.');
    } finally {
      setSubmitLoading(false);
    }
  }

  // Delete Category
  async function handleDelete(id, name) {
    if (!confirm(`Are you sure you want to delete category "${name}"?`)) return;

    setError('');
    setSuccess('');

    try {
      const res = await fetch(`/api/admin/categories?id=${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(`Successfully deleted category "${name}"!`);
        fetchCategories(); // reload list
      } else {
        setError(data.error || 'Failed to delete category.');
      }
    } catch (err) {
      setError('Network connection failed.');
    }
  }

  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>Categories Manager</h1>
        <p className={styles.subtitle}>Organize and classify your movie soundtrack database</p>
      </header>

      <div className={styles.tmdbGrid}>
        {/* Category List */}
        <section className={`${styles.panel} glass-panel`} style={{ flexGrow: 1 }}>
          <h2 className={styles.panelTitle} style={{ marginBottom: '20px' }}>Current Categories</h2>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="wave-container" style={{ justifyContent: 'center' }}>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
              </div>
            </div>
          ) : categories.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <FolderKanban size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <p>No categories created yet. Add one on the right to get started!</p>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Category Name</th>
                  <th>Slug URL</th>
                  <th style={{ textAlign: 'center' }}>Total Albums</th>
                  <th style={{ width: '80px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat.id}>
                    <td style={{ fontWeight: 600 }}>{cat.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>/{cat.slug}</td>
                    <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{cat._count.albums}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        onClick={() => handleDelete(cat.id, cat.name)}
                        className={styles.removeFile} 
                        style={{ padding: '6px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        title={cat._count.albums > 0 ? "Cannot delete category with albums" : "Delete category"}
                        disabled={cat._count.albums > 0}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* Add Category Form */}
        <aside className={`${styles.panel} glass-panel`} style={{ height: 'fit-content' }}>
          <h2 className={styles.panelTitle} style={{ marginBottom: '20px' }}>Add Category</h2>

          {error && (
            <div style={{ display: 'flex', gap: '8px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: 'var(--error)', fontSize: '0.85rem', marginBottom: '20px' }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div style={{ display: 'flex', gap: '8px', padding: '12px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px', color: 'var(--success)', fontSize: '0.85rem', marginBottom: '20px' }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleCreate}>
            <div className={styles.formGroup}>
              <label className="input-label">Category Name</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g. Tamil BGM, Hollywood, Anime" 
                value={newCategoryName}
                onChange={e => setNewCategoryName(e.target.value)}
                required
              />
            </div>
            
            <button 
              type="submit" 
              className="btn-primary" 
              style={{ width: '100%' }}
              disabled={submitLoading}
            >
              <Plus size={18} />
              <span>{submitLoading ? 'Adding...' : 'Create Category'}</span>
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
