// Mr.Charan — VibeRx
import { Song } from '@/types/music';

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatPlays(plays: number): string {
  if (plays >= 1000000) return `${(plays / 1000000).toFixed(1)}M`;
  if (plays >= 1000) return `${(plays / 1000).toFixed(1)}K`;
  return plays.toString();
}

export function formatFileSize(mb: number): string {
  if (mb >= 1000) return `${(mb / 1000).toFixed(1)} GB`;
  return `${mb.toFixed(1)} MB`;
}

export function getAlbumsFromSongs(songs: Song[]) {
  const albumMap = new Map<string, { id: string; title: string; artist: string; artwork: string; year?: number; songs: Song[] }>();
  songs.forEach(song => {
    if (!albumMap.has(song.album)) {
      albumMap.set(song.album, { id: `album_${song.album}`, title: song.album, artist: song.artist, artwork: song.artwork, year: song.year, songs: [] });
    }
    albumMap.get(song.album)?.songs.push(song);
  });
  return Array.from(albumMap.values());
}

export function getArtistsFromSongs(songs: Song[]) {
  const artistMap = new Map<string, { id: string; name: string; image: string; songs: Song[] }>();
  songs.forEach(song => {
    if (!artistMap.has(song.artist)) {
      artistMap.set(song.artist, { id: `artist_${song.artist}`, name: song.artist, image: song.artwork, songs: [] });
    }
    artistMap.get(song.artist)?.songs.push(song);
  });
  return Array.from(artistMap.values());
}

export function searchSongs(songs: Song[], query: string): Song[] {
  const q = query.toLowerCase().trim();
  if (!q) return songs;
  return songs.filter(s =>
    s.title.toLowerCase().includes(q) ||
    s.artist.toLowerCase().includes(q) ||
    s.album.toLowerCase().includes(q) ||
    (s.genre && s.genre.toLowerCase().includes(q))
  );
}

export function getTrendingSongs(songs: Song[]): Song[] {
  return [...songs].sort((a, b) => b.plays - a.plays).slice(0, 10);
}

export function getNewReleases(songs: Song[]): Song[] {
  return [...songs].sort((a, b) => (b.year || 0) - (a.year || 0)).slice(0, 8);
}

export function getSongsByMood(songs: Song[], mood: string): Song[] {
  const moodMap: Record<string, string[]> = {
    happy: ['pop', 'electronic'],
    energetic: ['rock', 'electronic', 'hiphop'],
    chill: ['indie', 'jazz', 'rnb'],
    romantic: ['pop', 'bollywood', 'rnb'],
    focus: ['classical', 'jazz', 'electronic'],
    sad: ['indie', 'pop'],
    party: ['electronic', 'hiphop', 'pop'],
    sleep: ['classical', 'jazz'],
  };
  const genres = moodMap[mood] || [];
  const filtered = songs.filter(s => s.genre && genres.includes(s.genre));
  return filtered.length > 0 ? filtered : songs.slice(0, 5);
}

export const MOCK_LYRICS_DATA: Record<string, string[]> = {};

export function getSongLyrics(songId: string): string[] | null {
  return null;
}

export function getTotalDuration(songs: Song[]): string {
  const total = songs.reduce((acc, s) => acc + s.duration, 0);
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}
