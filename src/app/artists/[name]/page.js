import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Film, Music, ArrowLeft } from 'lucide-react';
import styles from '@/styles/public.module.css';

export const revalidate = 0;

// Dynamic SEO Engine for Artist Search Profiles (Composer, Director, Cast Members)
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const artistName = decodeURIComponent(resolvedParams.name);

  const seoTitle = `${artistName} BGM Ringtones & soundtracks | BGM Studio`;
  const seoDesc = `Explore all premium movie soundtrack albums and background theme ringtones connected to ${artistName}. Download high fidelity background music (BGM) ringtones composed, directed, or starred by ${artistName} in high quality MP3 format!`;

  return {
    title: seoTitle,
    description: seoDesc,
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      type: 'profile',
      username: artistName,
    },
    twitter: {
      card: 'summary',
      title: seoTitle,
      description: seoDesc,
    }
  };
}

export default async function ArtistAlbumsPage({ params }) {
  const resolvedParams = await params;
  const artistName = decodeURIComponent(resolvedParams.name);

  let albums = [];

  try {
    // Search albums matching composer, director, or cast members
    albums = await prisma.album.findMany({
      where: {
        OR: [
          { director: { contains: artistName } },
          { composer: { contains: artistName } },
          { cast: { contains: artistName } }
        ]
      },
      include: {
        category: {
          select: { name: true, slug: true }
        },
        _count: {
          select: { tracks: true }
        }
      },
      orderBy: { releaseDate: 'desc' }
    });
  } catch (err) {
    console.error('Error fetching artist albums:', err);
  }

  return (
    <div className={styles.main} style={{ marginTop: '110px' }}>
      
      {/* Back Button */}
      <Link href="/" className="btn-secondary" style={{ display: 'inline-flex', gap: '8px', padding: '8px 16px', fontSize: '0.85rem', marginBottom: '28px' }}>
        <ArrowLeft size={16} />
        <span>Back to Home</span>
      </Link>

      <header style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
          Soundtracks for <span className="gradient-text">{artistName}</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Showing all {albums.length} movie soundtrack albums connected to this artist.
        </p>
      </header>

      {/* Grid of connected albums */}
      {albums.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Film size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
          <h3>No Connected Albums</h3>
          <p style={{ marginTop: '8px' }}>There are no movie soundtracks or albums linked to this director, composer, or cast profile in our database yet.</p>
        </div>
      ) : (
        <section className="grid-container">
          {albums.map(album => (
            <Link 
              key={album.id} 
              href={`/albums/${album.slug}`}
              className="glass-panel glass-panel-hover" 
              style={{ padding: '16px', display: 'flex', flexDirection: 'column', textDecoration: 'none' }}
            >
              {album.posterPath ? (
                <img 
                  src={album.posterPath} 
                  alt={album.title} 
                  style={{ width: '100%', aspectRatio: '2/3', borderRadius: '8px', objectFit: 'cover', marginBottom: '12px', border: '1px solid var(--border-light)' }} 
                />
              ) : (
                <div style={{ width: '100%', aspectRatio: '2/3', borderRadius: '8px', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Film size={32} style={{ opacity: 0.2 }} />
                </div>
              )}
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', height: '40px', marginBottom: '6px' }}>{album.title}</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
                <span className={styles.badge} style={{ fontSize: '0.7rem', padding: '2px 6px' }}>{album.category.name}</span>
                <span>{album._count.tracks} Tracks</span>
              </div>
            </Link>
          ))}
        </section>
      )}

    </div>
  );
}
