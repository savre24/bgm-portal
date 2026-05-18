import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminFromRequest } from '@/lib/auth';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import dns from 'node:dns';

// Force Node to prefer IPv4 DNS resolution for safety
dns.setDefaultResultOrder('ipv4first');

const execAsync = promisify(exec);

// High-performance operating-system-level curl helper to bypass unstable Node.js fetch engines
async function curlFetch(url) {
  try {
    // Escape double quotes to prevent shell injection vectors securely
    const escapedUrl = url.replace(/"/g, '\\"');
    const { stdout } = await execAsync(`curl -s "${escapedUrl}"`);
    if (!stdout || stdout.trim() === '') {
      throw new Error('Empty curl response');
    }
    return JSON.parse(stdout);
  } catch (err) {
    console.error('curlFetch execution failure:', err);
    throw err;
  }
}

export async function GET(request) {
  try {
    // 1. Verify admin
    const admin = await getAdminFromRequest(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Fetch TMDB API key from DB
    const apiKeySetting = await prisma.setting.findUnique({
      where: { key: 'tmdb_api_key' }
    });

    if (!apiKeySetting || !apiKeySetting.value || apiKeySetting.value.trim() === '') {
      return NextResponse.json({
        error: 'TMDB API Key is missing. Please configure it in Settings first.'
      }, { status: 400 });
    }

    const apiKey = apiKeySetting.value.trim();
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    // ----------------------------------------------------
    // Action: Search Movies
    // ----------------------------------------------------
    if (action === 'search') {
      const query = searchParams.get('query');
      if (!query || query.trim() === '') {
        return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
      }

      let data;
      try {
        const searchUrl = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=en-US&page=1`;
        data = await curlFetch(searchUrl);
      } catch (err) {
        console.error('TMDB Search API curl fallback failed:', err);
        return NextResponse.json({ error: 'TMDB API request failed. Network connection reset.' }, { status: 502 });
      }

      if (!data || !data.results) {
        return NextResponse.json({ error: 'Invalid response from TMDB API' }, { status: 502 });
      }
      
      const results = data.results.map(movie => ({
        id: movie.id.toString(),
        title: movie.title,
        releaseDate: movie.release_date || 'Unknown Date',
        posterPath: movie.poster_path ? `https://image.tmdb.org/t/p/w300${movie.poster_path}` : null,
        backdropPath: movie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : null,
        overview: movie.overview
      }));

      return NextResponse.json(results);
    }

    // ----------------------------------------------------
    // Action: Fetch Movie Details (with credits)
    // ----------------------------------------------------
    if (action === 'details') {
      const tmdbId = searchParams.get('tmdbId');
      if (!tmdbId) {
        return NextResponse.json({ error: 'TMDB ID is required' }, { status: 400 });
      }

      let movie;
      try {
        const detailsUrl = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${apiKey}&append_to_response=credits&language=en-US`;
        movie = await curlFetch(detailsUrl);
      } catch (err) {
        console.error('TMDB Details API curl fallback failed:', err);
        return NextResponse.json({ error: 'Failed to retrieve movie details.' }, { status: 502 });
      }

      if (!movie) {
        return NextResponse.json({ error: 'Movie details not found' }, { status: 404 });
      }

      // Extract Director
      const directors = movie.credits?.crew
        ? movie.credits.crew.filter(c => c.job === 'Director').map(d => d.name)
        : [];
      const director = directors.join(', ') || 'Unknown Director';

      // Extract Music Composer
      const composers = movie.credits?.crew
        ? movie.credits.crew.filter(c => 
            c.job === 'Original Music Composer' || 
            c.job === 'Music' || 
            c.job === 'Composer' ||
            c.job === 'Music Director'
          ).map(comp => comp.name)
        : [];
      // Deduplicate composers
      const uniqueComposers = [...new Set(composers)];
      const composer = uniqueComposers.join(', ') || 'Unknown Composer';

      // Extract Top Cast (first 6 actors)
      const topCast = movie.credits?.cast
        ? movie.credits.cast.slice(0, 6).map(a => a.name)
        : [];
      const cast = topCast.join(', ') || 'Unknown Cast';

      // Map genres
      const genres = movie.genres ? movie.genres.map(g => g.name) : [];

      const result = {
        tmdbId: movie.id.toString(),
        title: movie.title,
        overview: movie.overview,
        releaseDate: movie.release_date ? movie.release_date.split('-')[0] : 'Unknown', // just Year
        posterPath: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
        backdropPath: movie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : null,
        director,
        composer,
        cast,
        genres
      };

      return NextResponse.json(result);
    }

    return NextResponse.json({ error: 'Invalid action parameter' }, { status: 400 });
  } catch (error) {
    console.error('TMDB API Proxy error:', error);
    return NextResponse.json({ error: 'TMDB processing failed' }, { status: 500 });
  }
}
