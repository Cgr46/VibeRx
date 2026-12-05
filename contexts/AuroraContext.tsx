// Mr.Charan — VibeRx context
import React, { createContext, useState, useCallback, useEffect, useRef } from 'react';
import { universalMusicService, UnifiedTrack, AudioStream } from '@/services/universalMusicService';
import { unifiedToSong } from '@/services/platformProxies';
import { Song } from '@/types/music';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ConnectedPlatform {
  id: UnifiedTrack['source'];
  name: string;
  connected: boolean;
  color: string;
}

export interface AuroraContextType {
  // Auth — Aurora is access-free, no login required
  isAuthenticated: false;

  // Search
  searchResults: UnifiedTrack[];
  isSearching: boolean;
  searchQuery: string;
  search: (query: string) => Promise<void>;
  searchPlatform: (query: string, platform: UnifiedTrack['source']) => Promise<void>;
  clearSearch: () => void;

  // Trending / Discover
  trendingTracks: UnifiedTrack[];
  recommendations: UnifiedTrack[];
  newReleases: UnifiedTrack[];
  isLoadingTrending: boolean;
  loadTrending: () => Promise<void>;
  loadNewReleases: () => Promise<void>;
  getGenreTracks: (genre: string) => Promise<UnifiedTrack[]>;
  getMoodTracks: (mood: string) => Promise<UnifiedTrack[]>;

  // Playback
  currentTrack: UnifiedTrack | null;
  isPlaying: boolean;
  queue: UnifiedTrack[];
  queueIndex: number;
  playTrack: (track: UnifiedTrack, queue?: UnifiedTrack[]) => Promise<void>;
  playFromQueue: (index: number) => void;
  pause: () => void;
  resume: () => void;
  nextTrack: () => void;
  previousTrack: () => void;
  addToQueue: (track: UnifiedTrack) => void;
  clearQueue: () => void;
  shuffle: boolean;
  toggleShuffle: () => void;

  // Platforms
  connectedPlatforms: ConnectedPlatform[];
  connectPlatform: (id: UnifiedTrack['source']) => void;
  disconnectPlatform: (id: UnifiedTrack['source']) => void;

  // Converters
  trackToSong: (track: UnifiedTrack) => Song;
}

// ─── Context ──────────────────────────────────────────────────────────────────

export const AuroraContext = createContext<AuroraContextType | null>(null);

// ─── Platform registry ────────────────────────────────────────────────────────

const DEFAULT_PLATFORMS: ConnectedPlatform[] = [
  { id: 'spotify',      name: 'Spotify',       connected: false, color: '#1DB954' },
  { id: 'apple_music',  name: 'Apple Music',   connected: false, color: '#FC3C44' },
  { id: 'youtube_music',name: 'YouTube Music', connected: false, color: '#FF0000' },
  { id: 'soundcloud',   name: 'SoundCloud',    connected: false, color: '#FF5500' },
  { id: 'deezer',       name: 'Deezer',        connected: true,  color: '#A238FF' }, // Public API, no auth needed
  { id: 'tidal',        name: 'TIDAL',         connected: false, color: '#CCCCCC' },
  { id: 'jiosaavn',     name: 'JioSaavn',      connected: true,  color: '#2BC5B4' }, // Public API
  { id: 'gaana',        name: 'Gaana',         connected: false, color: '#E72C30' },
];

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AuroraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [searchResults, setSearchResults]   = useState<UnifiedTrack[]>([]);
  const [isSearching, setIsSearching]       = useState(false);
  const [searchQuery, setSearchQuery]       = useState('');

  const [trendingTracks, setTrendingTracks]   = useState<UnifiedTrack[]>([]);
  const [recommendations, setRecommendations] = useState<UnifiedTrack[]>([]);
  const [newReleases, setNewReleases]         = useState<UnifiedTrack[]>([]);
  const [isLoadingTrending, setIsLoadingTrending] = useState(false);

  const [currentTrack, setCurrentTrack] = useState<UnifiedTrack | null>(null);
  const [isPlaying, setIsPlaying]       = useState(false);
  const [queue, setQueue]               = useState<UnifiedTrack[]>([]);
  const [queueIndex, setQueueIndex]     = useState(0);
  const [shuffle, setShuffle]           = useState(false);

  const [connectedPlatforms, setConnectedPlatforms] = useState<ConnectedPlatform[]>(DEFAULT_PLATFORMS);

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load trending on mount
  useEffect(() => {
    loadTrending();
  }, []);

  // ─── Search ────────────────────────────────────────────────────────────────

  const search = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) { setSearchResults([]); return; }

    // Debounce
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await universalMusicService.searchEverywhere(query);
        setSearchResults(results);
      } finally {
        setIsSearching(false);
      }
    }, 350);
  }, []);

  const searchPlatform = useCallback(async (query: string, platform: UnifiedTrack['source']) => {
    setSearchQuery(query);
    setIsSearching(true);
    try {
      const results = await universalMusicService.searchPlatform(query, platform);
      setSearchResults(results);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults([]);
  }, []);

  // ─── Trending / Discover ───────────────────────────────────────────────────

  const loadTrending = useCallback(async () => {
    setIsLoadingTrending(true);
    try {
      const [trending, recs] = await Promise.all([
        universalMusicService.getTrendingTracks(),
        universalMusicService.getRecommendations(),
      ]);
      setTrendingTracks(trending);
      setRecommendations(recs);
    } finally {
      setIsLoadingTrending(false);
    }
  }, []);

  const loadNewReleases = useCallback(async () => {
    const releases = await universalMusicService.getNewReleases();
    setNewReleases(releases);
  }, []);

  const getGenreTracks = useCallback(async (genre: string) => {
    return universalMusicService.getGenreTracks(genre);
  }, []);

  const getMoodTracks = useCallback(async (mood: string) => {
    return universalMusicService.getMoodTracks(mood);
  }, []);

  // ─── Playback ──────────────────────────────────────────────────────────────

  const playTrack = useCallback(async (track: UnifiedTrack, trackQueue?: UnifiedTrack[]) => {
    setCurrentTrack(track);
    setIsPlaying(true);

    if (trackQueue) {
      setQueue(trackQueue);
      const idx = trackQueue.findIndex(t => t.id === track.id);
      setQueueIndex(idx >= 0 ? idx : 0);
    } else {
      setQueue(prev => {
        const exists = prev.findIndex(t => t.id === track.id);
        if (exists >= 0) { setQueueIndex(exists); return prev; }
        const newQueue = [...prev, track];
        setQueueIndex(newQueue.length - 1);
        return newQueue;
      });
    }

    try {
      await universalMusicService.playTrack(track);
    } catch (e) {
      console.warn('Stream unavailable for:', track.title);
    }
  }, []);

  const playFromQueue = useCallback((index: number) => {
    if (index < 0 || index >= queue.length) return;
    setQueueIndex(index);
    setCurrentTrack(queue[index]);
    setIsPlaying(true);
  }, [queue]);

  const nextTrack = useCallback(() => {
    if (!queue.length) return;
    let nextIdx: number;
    if (shuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = (queueIndex + 1) % queue.length;
    }
    setQueueIndex(nextIdx);
    setCurrentTrack(queue[nextIdx]);
    setIsPlaying(true);
  }, [queue, queueIndex, shuffle]);

  const previousTrack = useCallback(() => {
    if (!queue.length) return;
    const prevIdx = queueIndex > 0 ? queueIndex - 1 : queue.length - 1;
    setQueueIndex(prevIdx);
    setCurrentTrack(queue[prevIdx]);
    setIsPlaying(true);
  }, [queue, queueIndex]);

  const addToQueue = useCallback((track: UnifiedTrack) => {
    setQueue(prev => [...prev, track]);
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
    setQueueIndex(0);
  }, []);

  const toggleShuffle = useCallback(() => setShuffle(prev => !prev), []);

  // ─── Platform management ───────────────────────────────────────────────────

  const connectPlatform = useCallback((id: UnifiedTrack['source']) => {
    setConnectedPlatforms(prev =>
      prev.map(p => p.id === id ? { ...p, connected: true } : p)
    );
  }, []);

  const disconnectPlatform = useCallback((id: UnifiedTrack['source']) => {
    setConnectedPlatforms(prev =>
      prev.map(p => p.id === id ? { ...p, connected: false } : p)
    );
  }, []);

  // ─── Converters ────────────────────────────────────────────────────────────

  const trackToSong = useCallback((track: UnifiedTrack): Song => unifiedToSong(track), []);

  // ─── Context value ─────────────────────────────────────────────────────────

  const value: AuroraContextType = {
    isAuthenticated: false,

    searchResults,
    isSearching,
    searchQuery,
    search,
    searchPlatform,
    clearSearch,

    trendingTracks,
    recommendations,
    newReleases,
    isLoadingTrending,
    loadTrending,
    loadNewReleases,
    getGenreTracks,
    getMoodTracks,

    currentTrack,
    isPlaying,
    queue,
    queueIndex,
    playTrack,
    playFromQueue,
    pause: () => setIsPlaying(false),
    resume: () => setIsPlaying(true),
    nextTrack,
    previousTrack,
    addToQueue,
    clearQueue,
    shuffle,
    toggleShuffle,

    connectedPlatforms,
    connectPlatform,
    disconnectPlatform,

    trackToSong,
  };

  return <AuroraContext.Provider value={value}>{children}</AuroraContext.Provider>;
};
