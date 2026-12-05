// Mr.Charan — VibeRx player context
import React, { createContext, useState, useCallback, useRef, ReactNode, useEffect } from 'react';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { Song, PlayerState } from '@/types/music';
import { nativeMediaService } from '@/services/nativeMediaService';

interface PlayerContextType extends PlayerState {
  playSong: (song: Song, queue?: Song[]) => void;
  pauseResume: () => void;
  seekTo: (progress: number) => void;
  nextSong: () => void;
  prevSong: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  setVolume: (v: number) => void;
  setPlaybackSpeed: (s: number) => void;
  setSleepTimer: (minutes: number | null) => void;
  recentlyPlayed: Song[];
  showPlayer: boolean;
  setShowPlayer: (v: boolean) => void;
  showFullPlayer: boolean;
  setShowFullPlayer: (v: boolean) => void;
  toggleMagicShuffle: () => void;
  toggleMagicMix: () => void;
  setOutputProfile: (profile: import('@/types/music').OutputProfile) => void;
  setSpatialMode: (mode: import('@/types/music').SpatialMode) => void;
}

export const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const sleepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadRequestIdRef = useRef(0);

  const [state, setState] = useState<PlayerState>({
    currentSong: null,
    isPlaying: false,
    progress: 0,
    duration: 0,
    queue: [],
    queueIndex: 0,
    shuffle: false,
    repeat: 'none',
    volume: 1,
    playbackSpeed: 1.0,
    sleepTimer: null,
    magicShuffle: false,
    magicMix: false,
    playedSongIds: [],
    outputProfile: 'automatic',
    spatialMode: 'off',
  });
  const [showPlayer, setShowPlayer] = useState(false);
  const [showFullPlayer, setShowFullPlayer] = useState(false);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);

  // Keep state ref for callbacks
  const stateRef = useRef(state);
  stateRef.current = state;

  // Configure audio session on mount
  useEffect(() => {
    Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
    }).catch(error => {
      console.warn('Unable to configure the audio session:', error);
    });
    return () => {
      loadRequestIdRef.current += 1;
      unloadSound();
      if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    };
  }, []);

  const unloadSound = useCallback(async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch (error) {
        console.warn('Unable to unload previous audio:', error);
      }
      soundRef.current = null;
    }
  }, []);

  const onPlaybackStatusUpdate = useCallback((status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;

    const dur = (status.durationMillis || 0) / 1000;
    const pos = (status.positionMillis || 0) / 1000;
    const prog = dur > 0 ? pos / dur : 0;

    setState(prev => ({
      ...prev,
      progress: prog,
      duration: dur > 0 ? dur : prev.duration,
      isPlaying: status.isPlaying,
    }));

    // Auto-advance when track finishes
    if (status.didJustFinish) {
      const s = stateRef.current;
      if (s.repeat === 'one') {
        soundRef.current?.replayAsync().catch(error => {
          console.warn('Unable to replay the current track:', error);
        });
      } else {
        const nextIndex = s.shuffle
          ? Math.floor(Math.random() * s.queue.length)
          : s.queueIndex + 1;
        if (nextIndex < s.queue.length) {
          const nextSong = s.queue[nextIndex];
          setState(prev => ({ ...prev, queueIndex: nextIndex }));
          loadAndPlay(nextSong, s.queue, nextIndex);
        } else if (s.repeat === 'all' && s.queue.length > 0) {
          const firstSong = s.queue[0];
          setState(prev => ({ ...prev, queueIndex: 0 }));
          loadAndPlay(firstSong, s.queue, 0);
        }
      }
    }
  }, []);

  const loadAndPlay = useCallback(async (song: Song, queue: Song[], index: number) => {
    const requestId = ++loadRequestIdRef.current;
    await unloadSound();
    if (requestId !== loadRequestIdRef.current) return;

    const url = song.url;
    const hasValidUrl = Boolean(url) && (
      url.startsWith('http') ||
      url.startsWith('file://') ||
      url.startsWith('content://')
    ) && !url.includes('spotify:') && !url.includes('tidal:');

    setState(prev => ({
      ...prev,
      currentSong: song,
      isPlaying: false,
      progress: 0,
      duration: song.duration || 0,
      queue,
      queueIndex: index,
    }));
    setShowPlayer(true);

    setRecentlyPlayed(prev => {
      const filtered = prev.filter(s => s.id !== song.id);
      return [song, ...filtered].slice(0, 20);
    });

    if (!hasValidUrl) return;

    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        {
          shouldPlay: true,
          volume: stateRef.current.volume,
          rate: stateRef.current.playbackSpeed,
          shouldCorrectPitch: true,
          progressUpdateIntervalMillis: 500,
        },
        status => {
          if (requestId === loadRequestIdRef.current) onPlaybackStatusUpdate(status);
        }
      );
      if (requestId !== loadRequestIdRef.current) {
        await sound.unloadAsync();
        return;
      }
      soundRef.current = sound;

      nativeMediaService.startMediaService(song.title, song.artist, hasValidUrl);
    } catch (error) {
      if (requestId !== loadRequestIdRef.current) return;
      console.warn('Audio load failed for:', song.title, error);
      setState(prev => ({ ...prev, isPlaying: false }));
    }
  }, [unloadSound, onPlaybackStatusUpdate]);

  const playSong = useCallback((song: Song, queue?: Song[]) => {
    const newQueue = queue || stateRef.current.queue;
    const index = newQueue.findIndex(s => s.id === song.id);
    loadAndPlay(song, newQueue, index >= 0 ? index : 0);
  }, [loadAndPlay]);

  const pauseResume = useCallback(async () => {
    if (!soundRef.current) return;
    try {
      const status = await soundRef.current.getStatusAsync();
      if (status.isLoaded) {
        if (status.isPlaying) {
          await soundRef.current.pauseAsync();
          if (stateRef.current.currentSong) nativeMediaService.updatePlayback(stateRef.current.currentSong.title, stateRef.current.currentSong.artist, false);
        } else {
          await soundRef.current.playAsync();
          if (stateRef.current.currentSong) nativeMediaService.updatePlayback(stateRef.current.currentSong.title, stateRef.current.currentSong.artist, true);
        }
      }
    } catch (error) {
      console.warn('Unable to change playback state:', error);
    }
  }, []);

  const seekTo = useCallback(async (progress: number) => {
    setState(prev => ({ ...prev, progress }));
    if (!soundRef.current) return;
    try {
      const status = await soundRef.current.getStatusAsync();
      if (status.isLoaded && status.durationMillis) {
        await soundRef.current.setPositionAsync(progress * status.durationMillis);
      }
    } catch (error) {
      console.warn('Unable to seek audio:', error);
    }
  }, []);

  const nextSong = useCallback(() => {
    const s = stateRef.current;
    if (!s.queue.length) return;

    let nextIndex: number;
    if (s.magicShuffle) {
      const candidates = s.queue
        .map((song, index) => ({ song, index }))
        .filter(({ song, index }) => !s.playedSongIds.includes(song.id) && index !== s.queueIndex);

      if (candidates.length === 0) {
        if (s.repeat !== 'all') return;
        setState(prev => ({ ...prev, playedSongIds: [] }));
      }

      const pool = candidates.length
        ? candidates
        : s.queue.map((song, index) => ({ song, index }));
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      nextIndex = chosen?.index ?? s.queueIndex;

      setState(prev => ({
        ...prev,
        playedSongIds: [...prev.playedSongIds.filter(id => id !== s.queue[s.queueIndex]?.id), s.queue[s.queueIndex]?.id].filter(Boolean) as string[],
      }));
    } else {
      nextIndex = s.shuffle
        ? Math.floor(Math.random() * s.queue.length)
        : s.queueIndex + 1;
    }

    if (nextIndex >= s.queue.length) {
      if (s.repeat === 'all') nextIndex = 0;
      else return;
    }

    setState(prev => ({ ...prev, queueIndex: nextIndex }));
    loadAndPlay(s.queue[nextIndex], s.queue, nextIndex);
  }, [loadAndPlay]);

  const prevSong = useCallback(async () => {
    const s = stateRef.current;
    if (!s.queue.length) return;
    // If past 5s, restart current
    if (s.progress > 0.05) {
      await seekTo(0);
      return;
    }
    let prevIndex = s.queueIndex - 1;
    if (prevIndex < 0) prevIndex = s.queue.length - 1;
    setState(prev => ({ ...prev, queueIndex: prevIndex }));
    loadAndPlay(s.queue[prevIndex], s.queue, prevIndex);
  }, [loadAndPlay, seekTo]);

  const toggleShuffle = useCallback(() => setState(prev => ({ ...prev, shuffle: !prev.shuffle })), []);

  const toggleRepeat = useCallback(() => {
    setState(prev => {
      const modes: Array<'none' | 'all' | 'one'> = ['none', 'all', 'one'];
      return { ...prev, repeat: modes[(modes.indexOf(prev.repeat) + 1) % modes.length] };
    });
  }, []);

  const addToQueue = useCallback((song: Song) => {
    setState(prev => ({ ...prev, queue: [...prev.queue, song] }));
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setState(prev => {
      if (index < 0 || index >= prev.queue.length) return prev;
      const queue = prev.queue.filter((_, i) => i !== index);
      const queueIndex = queue.length === 0
        ? 0
        : Math.min(queue.length - 1, Math.max(0, prev.queueIndex - (index < prev.queueIndex ? 1 : 0)));
      return { ...prev, queue, queueIndex };
    });
  }, []);

  const setVolume = useCallback(async (v: number) => {
    setState(prev => ({ ...prev, volume: v }));
    try { await soundRef.current?.setVolumeAsync(v); } catch (error) {
      console.warn('Unable to change audio volume:', error);
    }
  }, []);

  const setPlaybackSpeed = useCallback(async (s: number) => {
    setState(prev => ({ ...prev, playbackSpeed: s }));
    try { await soundRef.current?.setRateAsync(s, true); } catch (error) {
      console.warn('Unable to change playback speed:', error);
    }
  }, []);

  const setSleepTimer = useCallback((minutes: number | null) => {
    if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    if (minutes === null) { setState(prev => ({ ...prev, sleepTimer: null })); return; }
    setState(prev => ({ ...prev, sleepTimer: minutes }));
    sleepTimerRef.current = setTimeout(async () => {
      try { await soundRef.current?.pauseAsync(); } catch (error) {
        console.warn('Unable to pause audio when sleep timer expires:', error);
      }
      setState(prev => ({ ...prev, isPlaying: false, sleepTimer: null }));
    }, minutes * 60 * 1000);
  }, []);

  const toggleMagicShuffle = useCallback(() => {
    setState(prev => ({
      ...prev,
      magicShuffle: !prev.magicShuffle,
      shuffle: !prev.magicShuffle ? true : prev.shuffle,
      playedSongIds: [],
    }));
  }, []);

  const toggleMagicMix = useCallback(() => {
    setState(prev => {
      if (prev.magicMix || prev.queue.length < 2) return { ...prev, magicMix: !prev.magicMix };

      const weighted = [...prev.queue].sort((a, b) => {
        const moodDelta = (a.mood || '').localeCompare(b.mood || '') * 0.25;
        const genreDelta = (a.genre || '').localeCompare(b.genre || '') * 0.75;
        return moodDelta + genreDelta;
      });

      const currentIndex = weighted.findIndex(s => s.id === prev.currentSong?.id);
      return {
        ...prev,
        magicMix: true,
        queue: weighted,
        queueIndex: currentIndex >= 0 ? currentIndex : 0,
      };
    });
  }, []);

  const setOutputProfile = useCallback((outputProfile: import('@/types/music').OutputProfile) => {
    setState(prev => ({ ...prev, outputProfile }));
  }, []);

  const setSpatialMode = useCallback((spatialMode: import('@/types/music').SpatialMode) => {
    setState(prev => ({ ...prev, spatialMode }));
  }, []);

  return (
    <PlayerContext.Provider value={{
      ...state,
      playSong, pauseResume, seekTo, nextSong, prevSong,
      toggleShuffle, toggleRepeat, addToQueue, removeFromQueue,
      setVolume, setPlaybackSpeed, setSleepTimer,
      toggleMagicShuffle, toggleMagicMix,
      setOutputProfile, setSpatialMode,
      recentlyPlayed,
      showPlayer, setShowPlayer,
      showFullPlayer, setShowFullPlayer,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}
