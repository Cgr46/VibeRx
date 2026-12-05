// Mr.Charan — VibeRx universal music service
import {
  UnifiedTrack, AudioStream, AppCredentials,
  SpotifyProxyService, AppleMusicProxyService, YouTubeMusicProxyService,
  SoundCloudProxyService, DeezerProxyService, TidalProxyService, JioSaavnProxyService,
  DEFAULT_SAMPLE_AUDIO_URL,
} from './platformProxies';

// App-level credentials are read from the Expo public environment.
const ENV = (globalThis as any).process?.env ?? {};

const APP_CREDENTIALS: AppCredentials = {
  spotifyToken: ENV.EXPO_PUBLIC_SPOTIFY_CLIENT_TOKEN || '',
  appleMusicToken: ENV.EXPO_PUBLIC_APPLE_MUSIC_JWT || '',
  youtubeApiKey: ENV.EXPO_PUBLIC_YOUTUBE_DATA_API_KEY || '',
  youtubeClientId: ENV.EXPO_PUBLIC_YOUTUBE_CLIENT_ID || '',
  soundcloudClientId: ENV.EXPO_PUBLIC_SOUNDCLOUD_CLIENT_ID || '',
  soundcloudToken: ENV.EXPO_PUBLIC_SOUNDCLOUD_OAUTH_TOKEN || '',
  deezerToken: ENV.EXPO_PUBLIC_DEEZER_APP_TOKEN || '',
  tidalToken: ENV.EXPO_PUBLIC_TIDAL_CLIENT_TOKEN || '',
};

export type { UnifiedTrack, AudioStream, AppCredentials };

export class UniversalMusicService {
  private spotifyProxy: SpotifyProxyService;
  private appleMusicProxy: AppleMusicProxyService;
  private youtubeMusicProxy: YouTubeMusicProxyService;
  private soundcloudProxy: SoundCloudProxyService;
  private deezerProxy: DeezerProxyService;
  private tidalProxy: TidalProxyService;
  private jiosaavnProxy: JioSaavnProxyService;

  constructor(credentials: AppCredentials = APP_CREDENTIALS) {
    this.spotifyProxy = new SpotifyProxyService(credentials);
    this.appleMusicProxy = new AppleMusicProxyService(credentials);
    this.youtubeMusicProxy = new YouTubeMusicProxyService(credentials);
    this.soundcloudProxy = new SoundCloudProxyService(credentials);
    this.deezerProxy = new DeezerProxyService(credentials);
    this.tidalProxy = new TidalProxyService(credentials);
    this.jiosaavnProxy = new JioSaavnProxyService();
  }

  /** Search across all connected platforms simultaneously */
  async searchEverywhere(query: string): Promise<UnifiedTrack[]> {
    if (!query.trim()) return [];
    try {
      const results = await Promise.allSettled([
        this.spotifyProxy.search(query),
        this.appleMusicProxy.search(query),
        this.youtubeMusicProxy.search(query),
        this.soundcloudProxy.search(query),
        this.deezerProxy.search(query),
        this.tidalProxy.search(query),
        this.jiosaavnProxy.search(query),
      ]);
      return this.mergeResults(results);
    } catch (error) {
      console.error('Universal search failed:', error);
      return [];
    }
  }

  /** Search a specific platform only */
  async searchPlatform(query: string, platform: UnifiedTrack['source']): Promise<UnifiedTrack[]> {
    try {
      switch (platform) {
        case 'spotify': return await this.spotifyProxy.search(query);
        case 'apple_music': return await this.appleMusicProxy.search(query);
        case 'youtube_music': return await this.youtubeMusicProxy.search(query);
        case 'soundcloud': return await this.soundcloudProxy.search(query);
        case 'deezer': return await this.deezerProxy.search(query);
        case 'tidal': return await this.tidalProxy.search(query);
        case 'jiosaavn': return await this.jiosaavnProxy.search(query);
        default: return [];
      }
    } catch {
      return [];
    }
  }

  /** Get a playable audio stream for a track */
  async playTrack(track: UnifiedTrack): Promise<AudioStream> {
    const streamUrl = await this.getHighQualityStream(track);
    return {
      url: streamUrl,
      quality: track.quality,
      bitrate: track.quality === 'lossless' ? '1411kbps' : track.quality === 'high' ? '320kbps' : '128kbps',
      format: track.quality === 'lossless' ? 'FLAC' : 'MP3',
    };
  }

  /** Get trending tracks aggregated from all platforms */
  async getTrendingTracks(): Promise<UnifiedTrack[]> {
    try {
      const results = await Promise.allSettled([
        this.spotifyProxy.getTrendingTracks(),
        this.deezerProxy.getTrending(),
        this.youtubeMusicProxy.getTrending(),
        this.soundcloudProxy.getTrending(),
      ]);
      const merged = this.mergeResults(results);
      return merged.length > 0 ? merged : [];
    } catch {
      return [];
    }
  }

  /** Get AI-style recommendations (based on local mock data for now) */
  async getRecommendations(seedTracks?: UnifiedTrack[]): Promise<UnifiedTrack[]> {
    return seedTracks?.length ? seedTracks.slice(0, 20) : [];
  }

  /** Get new releases */
  async getNewReleases(): Promise<UnifiedTrack[]> {
    try {
      const results = await Promise.allSettled([
        this.spotifyProxy.getTrendingTracks(),
        this.deezerProxy.getTrending(),
      ]);
      return this.mergeResults(results).slice(0, 30);
    } catch {
      return [];
    }
  }

  /** Get tracks for a specific mood */
  async getMoodTracks(mood: string): Promise<UnifiedTrack[]> {
    return this.searchEverywhere(mood);
  }

  /** Get tracks for a specific genre */
  async getGenreTracks(genre: string): Promise<UnifiedTrack[]> {
    return this.searchEverywhere(genre);
  }

  // ─── Private helpers ─────────────────────────────────────────────────────

  private async getHighQualityStream(track: UnifiedTrack): Promise<string> {
    // Return preview URL if available (works without auth)
    if (track.previewUrl) return track.previewUrl;
    if (track.streamUrl) return track.streamUrl;

    try {
      switch (track.source) {
        case 'spotify':
          return await this.spotifyProxy.getHighQualityStream(track.sourceTrackId);
        case 'apple_music':
          return await this.appleMusicProxy.getHighQualityStream(track.sourceTrackId);
        case 'youtube_music':
          return await this.youtubeMusicProxy.getHighQualityStream(track.sourceTrackId);
        case 'soundcloud':
          return await this.soundcloudProxy.getHighQualityStream(track.sourceTrackId);
        case 'deezer':
          return await this.deezerProxy.getHighQualityStream(track.sourceTrackId);
        case 'tidal':
          return await this.tidalProxy.getHighQualityStream(track.sourceTrackId);
        case 'jiosaavn':
          return await this.jiosaavnProxy.getHighQualityStream(track.sourceTrackId);
        default:
          return track.streamUrl || DEFAULT_SAMPLE_AUDIO_URL;
      }
    } catch {
      return track.streamUrl || DEFAULT_SAMPLE_AUDIO_URL;
    }
  }

  /** Merge and de-duplicate results from multiple platforms, sorted by popularity */
  private mergeResults(results: PromiseSettledResult<UnifiedTrack[]>[]): UnifiedTrack[] {
    const seen = new Set<string>();
    const tracks: UnifiedTrack[] = [];

    for (const result of results) {
      if (result.status !== 'fulfilled') continue;
      for (const track of result.value) {
        // De-duplicate by normalized title + artist
        const key = `${track.title.toLowerCase().trim()}__${track.artist.toLowerCase().trim()}`;
        if (!seen.has(key)) {
          seen.add(key);
          tracks.push(track);
        }
      }
    }

    // Sort by popularity descending
    return tracks.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  }
}

// Singleton instance for use throughout the app
export const universalMusicService = new UniversalMusicService();
