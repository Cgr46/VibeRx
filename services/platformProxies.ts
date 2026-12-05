// Mr.Charan — VibeRx platform proxy services
// Architecture layer: each class models a streaming platform's public API surface.
// Platform playback requires valid credentials in the Expo public environment.

import { Song } from '@/types/music';

const DEFAULT_COVER = 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&q=80';
export const DEFAULT_SAMPLE_AUDIO_URL = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

// ─── Shared types ─────────────────────────────────────────────────────────────

export interface UnifiedTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  coverArt: string;
  source: 'spotify' | 'apple_music' | 'youtube_music' | 'soundcloud' | 'deezer' | 'tidal' | 'jiosaavn' | 'gaana';
  sourceTrackId: string;
  streamUrl: string;
  isPlayable: boolean;
  quality: 'lossless' | 'high' | 'medium' | 'standard' | 'original';
  popularity?: number;
  isExplicit?: boolean;
  previewUrl?: string;
  language?: string;
}

export interface AudioStream {
  url: string;
  quality: string;
  bitrate: string;
  format: string;
}

export interface AppCredentials {
  spotifyToken?: string;
  appleMusicToken?: string;
  youtubeApiKey?: string;
  youtubeClientId?: string;
  soundcloudClientId?: string;
  soundcloudToken?: string;
  deezerToken?: string;
  tidalToken?: string;
  jiosaavnKey?: string;
}

/** Convert UnifiedTrack → local Song shape */
export function unifiedToSong(t: UnifiedTrack): Song {
  return {
    id: t.id,
    title: t.title,
    artist: t.artist,
    album: t.album,
    duration: t.duration,
    artwork: t.coverArt,
    url: t.previewUrl || t.streamUrl || DEFAULT_SAMPLE_AUDIO_URL,
    downloaded: false,
    quality: t.quality,
    liked: false,
    plays: 0,
    source: t.source === 'apple_music' ? 'apple' : t.source === 'youtube_music' ? 'youtube' : t.source as Song['source'],
    language: t.language,
  };
}

// ─── Spotify Proxy ────────────────────────────────────────────────────────────

export class SpotifyProxyService {
  private baseUrl = 'https://api.spotify.com/v1';
  private clientToken: string;

  constructor(credentials: AppCredentials) {
    this.clientToken = credentials.spotifyToken || '';
  }

  async search(query: string): Promise<UnifiedTrack[]> {
    if (!this.clientToken) return this.mockSearch(query, 'spotify');
    try {
      const response = await fetch(
        `${this.baseUrl}/search?q=${encodeURIComponent(query)}&type=track&limit=50`,
        { headers: { 'Authorization': `Bearer ${this.clientToken}`, 'Content-Type': 'application/json' } }
      );
      if (!response.ok) return this.mockSearch(query, 'spotify');
      const data = await response.json();
      return (data.tracks?.items || []).map((track: any) => this.formatTrack(track));
    } catch {
      return this.mockSearch(query, 'spotify');
    }
  }

  async getTrendingTracks(): Promise<UnifiedTrack[]> {
    if (!this.clientToken) return this.mockTrending('spotify');
    try {
      const response = await fetch(
        `${this.baseUrl}/search?q=year:2024&type=track&limit=50&market=US`,
        { headers: { 'Authorization': `Bearer ${this.clientToken}` } }
      );
      if (!response.ok) return this.mockTrending('spotify');
      const data = await response.json();
      return (data.tracks?.items || []).map((t: any) => this.formatTrack(t));
    } catch {
      return this.mockTrending('spotify');
    }
  }

  async getHighQualityStream(trackId: string): Promise<string> {
    return `spotify:track:${trackId}`;
  }

  async getPlaylistTracks(playlistId: string): Promise<UnifiedTrack[]> {
    if (!this.clientToken) return [];
    try {
      const response = await fetch(
        `${this.baseUrl}/playlists/${playlistId}/tracks`,
        { headers: { 'Authorization': `Bearer ${this.clientToken}` } }
      );
      const data = await response.json();
      return (data.items || []).map((item: any) => this.formatTrack(item.track));
    } catch {
      return [];
    }
  }

  private formatTrack(track: any): UnifiedTrack {
    return {
      id: `spotify_${track.id}`,
      title: track.name,
      artist: track.artists?.[0]?.name || 'Unknown',
      album: track.album?.name || 'Unknown',
      duration: (track.duration_ms || 0) / 1000,
      coverArt: track.album?.images?.[0]?.url || DEFAULT_COVER,
      source: 'spotify',
      sourceTrackId: track.id,
      streamUrl: track.preview_url || `spotify:track:${track.id}`,
      previewUrl: track.preview_url,
      isPlayable: true,
      popularity: track.popularity,
      isExplicit: track.explicit,
      quality: 'high',
    };
  }

  private mockSearch(query: string, source: UnifiedTrack['source']): UnifiedTrack[] { return []; }
  private mockTrending(source: UnifiedTrack['source']): UnifiedTrack[] { return []; }
}

// ─── Apple Music Proxy ────────────────────────────────────────────────────────

export class AppleMusicProxyService {
  private baseUrl = 'https://api.music.apple.com/v1';
  private jwtToken: string;

  constructor(credentials: AppCredentials) {
    this.jwtToken = credentials.appleMusicToken || '';
  }

  async search(query: string): Promise<UnifiedTrack[]> {
    if (!this.jwtToken) return this.mockSearch(query);
    try {
      const response = await fetch(
        `${this.baseUrl}/catalog/us/search?term=${encodeURIComponent(query)}&types=songs&limit=50`,
        { headers: { 'Authorization': `Bearer ${this.jwtToken}`, 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      if (!data.results?.songs) return this.mockSearch(query);
      return data.results.songs.data.map((song: any) => this.formatTrack(song));
    } catch {
      return this.mockSearch(query);
    }
  }

  async getHighQualityStream(trackId: string): Promise<string> {
    return `https://music.apple.com/song/${trackId}`;
  }

  async getFeaturedPlaylists(): Promise<UnifiedTrack[]> {
    return [];
  }

  async getPlaylistTracks(playlistId: string): Promise<UnifiedTrack[]> {
    if (!this.jwtToken) return [];
    try {
      const response = await fetch(
        `${this.baseUrl}/catalog/us/playlists/${playlistId}/tracks`,
        { headers: { 'Authorization': `Bearer ${this.jwtToken}` } }
      );
      const data = await response.json();
      return data.data.map((song: any) => this.formatTrack(song));
    } catch {
      return [];
    }
  }

  private formatArtworkUrl(artwork: any): string {
    if (!artwork) return DEFAULT_COVER;
    return artwork.url.replace('{w}', '500').replace('{h}', '500');
  }

  private formatTrack(song: any): UnifiedTrack {
    return {
      id: `apple_${song.id}`,
      title: song.attributes?.name || 'Unknown',
      artist: song.attributes?.artistName || 'Unknown',
      album: song.attributes?.albumName || 'Unknown',
      duration: (song.attributes?.durationInMillis || 0) / 1000,
      coverArt: this.formatArtworkUrl(song.attributes?.artwork),
      source: 'apple_music',
      sourceTrackId: song.id,
      streamUrl: `https://music.apple.com/song/${song.id}`,
      isPlayable: true,
      isExplicit: song.attributes?.contentRating === 'explicit',
      quality: 'lossless',
    };
  }

  private mockSearch(query: string): UnifiedTrack[] {
    return [];
  }
}

// ─── YouTube Music Proxy ──────────────────────────────────────────────────────

export class YouTubeMusicProxyService {
  private baseUrl = 'https://www.googleapis.com/youtube/v3';
  private apiKey: string;

  constructor(credentials: AppCredentials) {
    this.apiKey = credentials.youtubeApiKey || '';
  }

  async search(query: string): Promise<UnifiedTrack[]> {
    if (!this.apiKey) return this.mockSearch(query);
    try {
      const response = await fetch(
        `${this.baseUrl}/search?part=snippet&q=${encodeURIComponent(query)}&type=video&videoCategoryId=10&maxResults=50&key=${this.apiKey}`
      );
      const data = await response.json();
      return (data.items || []).map((item: any) => this.formatItem(item));
    } catch {
      return this.mockSearch(query);
    }
  }

  async getHighQualityStream(videoId: string): Promise<string> {
    return `https://music.youtube.com/watch?v=${videoId}`;
  }

  async getTrending(): Promise<UnifiedTrack[]> {
    if (!this.apiKey) return [];
    try {
      const response = await fetch(
        `${this.baseUrl}/videos?part=snippet,contentDetails&chart=mostPopular&videoCategoryId=10&maxResults=50&key=${this.apiKey}`
      );
      const data = await response.json();
      return (data.items || []).map((item: any) => this.formatItem(item));
    } catch {
      return [];
    }
  }

  private formatItem(item: any): UnifiedTrack {
    const videoId = item.id?.videoId || item.id;
    const snippet = item.snippet || {};
    return {
      id: `youtube_${videoId}`,
      title: snippet.title || 'Unknown',
      artist: snippet.channelTitle || 'Unknown',
      album: 'YouTube Music',
      duration: 0,
      coverArt: snippet.thumbnails?.high?.url || DEFAULT_COVER,
      source: 'youtube_music',
      sourceTrackId: videoId,
      streamUrl: `https://music.youtube.com/watch?v=${videoId}`,
      isPlayable: true,
      quality: 'high',
    };
  }

  private mockSearch(query: string): UnifiedTrack[] {
    return [];
  }
}

// ─── SoundCloud Proxy ─────────────────────────────────────────────────────────

export class SoundCloudProxyService {
  private baseUrl = 'https://api-v2.soundcloud.com';
  private clientId: string;
  private oauthToken: string;

  constructor(credentials: AppCredentials) {
    this.clientId = credentials.soundcloudClientId || '';
    this.oauthToken = credentials.soundcloudToken || '';
  }

  async search(query: string): Promise<UnifiedTrack[]> {
    if (!this.clientId) return this.mockSearch(query);
    try {
      const response = await fetch(
        `${this.baseUrl}/search/tracks?q=${encodeURIComponent(query)}&limit=50&client_id=${this.clientId}`,
        { headers: { 'Authorization': `Bearer ${this.oauthToken}`, 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return (data.collection || [])
        .filter((item: any) => item.kind === 'track')
        .map((track: any) => this.formatTrack(track));
    } catch {
      return this.mockSearch(query);
    }
  }

  async getHighQualityStream(trackId: string): Promise<string> {
    if (!this.clientId) return '';
    try {
      const track = await fetch(
        `${this.baseUrl}/tracks/${trackId}?client_id=${this.clientId}`
      ).then(r => r.json());
      if (track.download_url) return `${track.download_url}?client_id=${this.clientId}`;
      const transcoding = track.media?.transcodings?.find((t: any) => t.format?.mime_type === 'audio/mpeg');
      if (transcoding) return `${transcoding.url}?client_id=${this.clientId}`;
      return track.uri || '';
    } catch {
      return '';
    }
  }

  async getTrending(): Promise<UnifiedTrack[]> {
    if (!this.clientId) return [];
    try {
      const response = await fetch(
        `${this.baseUrl}/charts/soundcloud:tracks:trending_geo?limit=50&client_id=${this.clientId}`
      );
      const data = await response.json();
      return (data.collection || []).map((item: any) => this.formatTrack(item.track));
    } catch {
      return [];
    }
  }

  private formatTrack(track: any): UnifiedTrack {
    return {
      id: `soundcloud_${track.id}`,
      title: track.title || 'Unknown',
      artist: track.user?.username || 'Unknown',
      album: track.user?.username || 'Unknown',
      duration: (track.duration || 0) / 1000,
      coverArt: track.artwork_url?.replace('-large.jpg', '-t500x500.jpg') || DEFAULT_COVER,
      source: 'soundcloud',
      sourceTrackId: String(track.id),
      streamUrl: track.uri || '',
      isPlayable: true,
      quality: track.download_url ? 'original' : 'high',
    };
  }

  private mockSearch(query: string): UnifiedTrack[] {
    return [];
  }
}

// ─── Deezer Proxy ─────────────────────────────────────────────────────────────

export class DeezerProxyService {
  private baseUrl = 'https://api.deezer.com';
  private appToken: string;

  constructor(credentials: AppCredentials) {
    this.appToken = credentials.deezerToken || '';
  }

  async search(query: string): Promise<UnifiedTrack[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/search/track?q=${encodeURIComponent(query)}&limit=50`
      );
      const data = await response.json();
      return (data.data || [])
        .filter((track: any) => track.preview)
        .map((track: any) => this.formatTrack(track));
    } catch {
      return this.mockSearch(query);
    }
  }

  async getHighQualityStream(trackId: string): Promise<string> {
    try {
      const track = await fetch(`${this.baseUrl}/track/${trackId}`).then(r => r.json());
      return track.preview || '';
    } catch {
      return '';
    }
  }

  async getTrending(): Promise<UnifiedTrack[]> {
    try {
      const response = await fetch(`${this.baseUrl}/chart/0/tracks?limit=50`);
      const data = await response.json();
      return (data.data || []).map((track: any) => this.formatTrack(track));
    } catch {
      return [];
    }
  }

  async getPlaylistTracks(playlistId: string): Promise<UnifiedTrack[]> {
    try {
      const response = await fetch(`${this.baseUrl}/playlist/${playlistId}/tracks`);
      const data = await response.json();
      return (data.data || []).map((track: any) => this.formatTrack(track));
    } catch {
      return [];
    }
  }

  private formatTrack(track: any): UnifiedTrack {
    return {
      id: `deezer_${track.id}`,
      title: track.title || 'Unknown',
      artist: track.artist?.name || 'Unknown',
      album: track.album?.title || 'Unknown',
      duration: track.duration || 0,
      coverArt: track.album?.cover_xl || DEFAULT_COVER,
      source: 'deezer',
      sourceTrackId: String(track.id),
      streamUrl: track.preview || '',
      previewUrl: track.preview,
      isPlayable: true,
      quality: 'high',
      isExplicit: track.explicit_lyrics || false,
    };
  }

  private mockSearch(query: string): UnifiedTrack[] {
    return [];
  }
}

// ─── TIDAL Proxy ──────────────────────────────────────────────────────────────

export class TidalProxyService {
  private baseUrl = 'https://openapi.tidal.com/v2';
  private token: string;

  constructor(credentials: AppCredentials) {
    this.token = credentials.tidalToken || '';
  }

  async search(query: string): Promise<UnifiedTrack[]> {
    if (!this.token) return this.mockSearch(query);
    try {
      const response = await fetch(
        `${this.baseUrl}/searchresults/${encodeURIComponent(query)}?countryCode=US&include=tracks`,
        { headers: { 'Authorization': `Bearer ${this.token}`, 'Content-Type': 'application/vnd.api+json' } }
      );
      const data = await response.json();
      return (data.tracks?.data || []).map((item: any) => this.formatTrack(item));
    } catch {
      return this.mockSearch(query);
    }
  }

  async getHighQualityStream(trackId: string): Promise<string> {
    return `tidal:track:${trackId}`;
  }

  private formatTrack(item: any): UnifiedTrack {
    const attrs = item.attributes || {};
    return {
      id: `tidal_${item.id}`,
      title: attrs.title || 'Unknown',
      artist: attrs.artists?.[0]?.name || 'Unknown',
      album: attrs.album?.title || 'Unknown',
      duration: (attrs.duration || 0) / 1000,
      coverArt: attrs.imageLinks?.[0]?.href || DEFAULT_COVER,
      source: 'tidal',
      sourceTrackId: item.id,
      streamUrl: `tidal:track:${item.id}`,
      isPlayable: true,
      quality: 'lossless',
    };
  }

  private mockSearch(query: string): UnifiedTrack[] {
    return [];
  }
}

// ─── JioSaavn Proxy ───────────────────────────────────────────────────────────

export class JioSaavnProxyService {
  private baseUrl = 'https://www.jiosaavn.com/api.php';

  async search(query: string): Promise<UnifiedTrack[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}?__call=autocomplete.get&query=${encodeURIComponent(query)}&_format=json&_marker=0&ctx=web6dot0`
      );
      const data = await response.json();
      return (data.songs?.data || []).map((song: any) => this.formatTrack(song));
    } catch {
      return this.mockSearch(query);
    }
  }

  async getHighQualityStream(trackId: string): Promise<string> {
    return `https://www.jiosaavn.com/song/${trackId}`;
  }

  private formatTrack(song: any): UnifiedTrack {
    return {
      id: `jiosaavn_${song.id}`,
      title: song.title || 'Unknown',
      artist: song.more_info?.music || song.subtitle?.split(' - ')[0] || 'Unknown',
      album: song.more_info?.album || 'Unknown',
      duration: parseInt(song.more_info?.duration || '0', 10),
      coverArt: song.image?.replace('150x150', '500x500') || DEFAULT_COVER,
      source: 'jiosaavn',
      sourceTrackId: song.id,
      streamUrl: song.url || `https://www.jiosaavn.com/song/${song.id}`,
      isPlayable: true,
      quality: 'high',
      language: song.language,
    };
  }

  private mockSearch(query: string): UnifiedTrack[] {
    return [];
  }
}

// Mock provider data has been removed. Providers return live API results or empty arrays.
