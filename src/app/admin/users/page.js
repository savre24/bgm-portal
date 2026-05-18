'use client';

import { useEffect, useState } from 'react';
import { Users, Trash2, Search, AlertCircle, Calendar } from 'lucide-react';
import styles from '@/styles/admin.module.css';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch users list
  async function fetchUsers() {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else {
        setError('Failed to load registered users.');
      }
    } catch (err) {
      console.error('Failed to load users:', err);
      setError('Connection error occurred.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  // Delete/Deactivate user
  async function handleDelete(id, username) {
    if (!confirm(`Are you absolutely sure you want to delete user account "${username}"? This action cannot be undone.`)) return;

    setError('');
    setSuccess('');

    try {
      const res = await fetch(`/api/admin/users?id=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setSuccess(`Successfully deleted user account "${username}"!`);
        fetchUsers(); // reload list
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to delete user.');
      }
    } catch (err) {
      setError('Network connection failed.');
    }
  }

  // Filter users based on query
  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>Registered Members</h1>
        <p className={styles.subtitle}>Inspect, search, and manage registered public portal users</p>
      </header>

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

      <div style={{ display: 'flex', gap: '20px', flexDirection: 'column' }}>
        
        {/* Dynamic Overview Stats & Live Filters */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="glass-panel" style={{ padding: '14px 24px', display: 'flex', alignItems: 'center', gap: '12px', minWidth: '180px' }}>
            <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(124, 58, 237, 0.1)', color: 'var(--accent-primary)' }}>
              <Users size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total Members</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{users.length}</div>
            </div>
          </div>

          {/* Live Search Input */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-field" 
              style={{ paddingLeft: '42px' }}
              placeholder="Search by username or email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Users Data Grid Panel */}
        <section className={`${styles.panel} glass-panel`} style={{ width: '100%' }}>
          <h2 className={styles.panelTitle} style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users className={styles.logoAccent} size={20} />
            <span>Registered Portal Accounts</span>
          </h2>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="wave-container" style={{ justifyContent: 'center' }}>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
              </div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <Users size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <p>{searchQuery ? 'No members match your search criteria.' : 'No users have registered on your portal yet.'}</p>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email Address</th>
                  <th>Joined Date</th>
                  <th style={{ width: '100px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.username}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      <Calendar size={13} style={{ display: 'inline', verticalAlign: '-1px', marginRight: '4px', opacity: 0.6 }} />
                      {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        onClick={() => handleDelete(user.id, user.username)}
                        className={styles.removeFile} 
                        style={{ 
                          padding: '6px 12px', 
                          borderRadius: '6px', 
                          background: 'rgba(239, 68, 68, 0.08)', 
                          border: '1px solid rgba(239, 68, 68, 0.15)', 
                          color: 'var(--error)',
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '6px',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}
                        title="Delete User Account"
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

      </div>
    </div>
  );
}
