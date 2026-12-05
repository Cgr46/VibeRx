// Mr.Charan — VibeRx
export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  artwork: string;
  url: string;
  downloaded: boolean;
  mediaType?: 'audio' | 'video';
  quality: 'original' | 'lossless' | 'high' | 'medium' | 'standard';
  liked: boolean;
  plays: number;
  lyrics?: boolean | string[];
  genre?: string;
  year?: number;
  source?: 'local' | 'spotify' | 'apple' | 'youtube' | 'soundcloud' | 'tidal' | 'deezer' | 'amazon' | 'jiosaavn' | 'gaana';
  language?: string;
  bpm?: number;
  mood?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  year?: number;
  songs: Song[];
  genre?: string;
}

export interface Artist {
  id: string;
  name: string;
  image: string;
  songs: Song[];
  albums: Album[];
  followers?: number;
  verified?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  artwork?: string;
  songs: Song[];
  createdAt: number;
  updatedAt: number;
  isAI?: boolean;
  mood?: string;
  collaborative?: boolean;
}

export interface DownloadItem {
  songId: string;
  progress: number;
  status: 'pending' | 'downloading' | 'completed' | 'failed' | 'paused';
  quality: 'original' | 'lossless' | 'high' | 'medium' | 'standard';
  speed?: string;
  size?: string;
  eta?: string;
}

export type OutputProfile = 'automatic' | 'earphones' | 'headphones' | 'soundbar' | 'speaker';
export type SpatialMode = 'off' | 'surround' | 'dolby-atmos';

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  queue: Song[];
  queueIndex: number;
  shuffle: boolean;
  repeat: 'none' | 'all' | 'one';
  volume: number;
  playbackSpeed: number;
  sleepTimer: number | null;
  magicShuffle: boolean;
  magicMix: boolean;
  playedSongIds: string[];
  outputProfile: OutputProfile;
  spatialMode: SpatialMode;
}

export interface MoodPlaylist {
  id: string;
  mood: string;
  label: string;
  emoji: string;
  color: string;
  songs: Song[];
}

export interface RecentlyPlayed {
  song: Song;
  playedAt: number;
}

export type LibraryTab = 'Songs' | 'Albums' | 'Artists' | 'Playlists' | 'Podcasts' | 'Favorites';
export type HomeSection = 'recent' | 'trending' | 'newReleases' | 'aiMix' | 'moods';

export interface MediaFolder {
  uri: string;
  name: string;
  hidden: boolean;
}
