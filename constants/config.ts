// Mr.Charan — VibeRx
export const APP_NAME = 'VibeRx™';
export const APP_VERSION = '2.0.0';
export const APP_TAGLINE = 'One Place. Every Vibe.';

export const QUALITY_OPTIONS = [
  { label: 'Original', description: 'Lossless · Best quality', bitrate: 0, id: 'original', icon: 'diamond', color: '#D4AF37' },
  { label: 'Lossless', description: 'FLAC · Studio quality', bitrate: 0, id: 'lossless', icon: 'star', color: '#CE93D8' },
  { label: 'High', description: '320 kbps · Great quality', bitrate: 320, id: 'high', icon: 'high-quality', color: '#4FC3F7' },
  { label: 'Medium', description: '160 kbps · Balanced', bitrate: 160, id: 'medium', icon: 'graphic-eq', color: '#A5D6A7' },
  { label: 'Data Saver', description: '64 kbps · Save data', bitrate: 64, id: 'standard', icon: 'data-saver-on', color: '#FFCC80' },
];

export const EQ_PRESETS = [
  { name: 'Flat', bands: [0, 0, 0, 0, 0, 0, 0] },
  { name: 'Bass Boost', bands: [7, 5, 3, 0, 0, 0, 0] },
  { name: 'Treble Boost', bands: [0, 0, 0, 2, 4, 6, 7] },
  { name: 'Pop', bands: [-1, 2, 4, 5, 3, 1, -1] },
  { name: 'Rock', bands: [5, 2, -1, -2, 1, 3, 5] },
  { name: 'Jazz', bands: [3, 2, 1, 0, 1, 2, 3] },
  { name: 'Classical', bands: [0, 0, 0, 0, 1, 3, 5] },
  { name: 'Hip-Hop', bands: [6, 4, 2, 0, 0, 1, 2] },
  { name: 'Electronic', bands: [4, 3, 0, -1, 0, 3, 5] },
  { name: 'Acoustic', bands: [2, 3, 2, 1, 2, 3, 2] },
  { name: 'R&B', bands: [5, 3, 1, 0, 0, 2, 4] },
  { name: 'Podcast', bands: [-2, 0, 3, 5, 4, 2, 0] },
];

export const EQ_BANDS = ['32Hz', '64Hz', '125Hz', '250Hz', '500Hz', '1kHz', '4kHz'];

export const PLAYBACK_SPEEDS = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0];

export const MUSIC_PLATFORMS = [
  { id: 'spotify', name: 'Spotify', color: '#1DB954', icon: 'music-note' },
  { id: 'apple', name: 'Apple Music', color: '#FC3C44', icon: 'music-note' },
  { id: 'youtube', name: 'YouTube Music', color: '#FF0000', icon: 'play-circle' },
  { id: 'soundcloud', name: 'SoundCloud', color: '#FF5500', icon: 'cloud' },
  { id: 'tidal', name: 'Tidal', color: '#00FFFF', icon: 'waves' },
  { id: 'deezer', name: 'Deezer', color: '#EF5466', icon: 'library-music' },
  { id: 'amazon', name: 'Amazon Music', color: '#FF9900', icon: 'store' },
  { id: 'jiosaavn', name: 'JioSaavn', color: '#2BC5B4', icon: 'music-note' },
  { id: 'gaana', name: 'Gaana', color: '#E72B2B', icon: 'music-note' },
  { id: 'wynk', name: 'Wynk Music', color: '#8B2FC9', icon: 'music-note' },
];

export const LANGUAGES = [
  'English', 'Hindi', 'Kannada', 'Telugu', 'Tamil', 'Malayalam',
  'Bengali', 'Marathi', 'Punjabi', 'Gujarati', 'Urdu',
  'Japanese', 'Korean', 'Chinese', 'Spanish', 'French',
  'German', 'Arabic', 'Russian', 'Turkish', 'Portuguese',
];

export const MOODS = [
  { id: 'happy', label: 'Happy', emoji: '😊', color: '#FFD700' },
  { id: 'energetic', label: 'Energetic', emoji: '⚡', color: '#FF6B35' },
  { id: 'chill', label: 'Chill', emoji: '🌊', color: '#4FC3F7' },
  { id: 'romantic', label: 'Romantic', emoji: '💕', color: '#F48FB1' },
  { id: 'focus', label: 'Focus', emoji: '🎯', color: '#A5D6A7' },
  { id: 'sad', label: 'Sad', emoji: '🌧️', color: '#90CAF9' },
  { id: 'party', label: 'Party', emoji: '🎉', color: '#CE93D8' },
  { id: 'sleep', label: 'Sleep', emoji: '🌙', color: '#7986CB' },
];

export const GENRES = [
  { id: 'all', label: 'All' },
  { id: 'pop', label: 'Pop' },
  { id: 'hiphop', label: 'Hip-Hop' },
  { id: 'rock', label: 'Rock' },
  { id: 'rnb', label: 'R&B' },
  { id: 'electronic', label: 'Electronic' },
  { id: 'jazz', label: 'Jazz' },
  { id: 'classical', label: 'Classical' },
  { id: 'bollywood', label: 'Bollywood' },
  { id: 'indie', label: 'Indie' },
  { id: 'metal', label: 'Metal' },
  { id: 'latin', label: 'Latin' },
];
