// Mr.Charan — VibeRx library context
import React, { createContext, useState, useCallback, ReactNode } from 'react';
import { Song, Playlist, DownloadItem } from '@/types/music';

interface LibraryContextType {
  songs: Song[];
  playlists: Playlist[];
  downloads: DownloadItem[];
  addSong: (song: Song) => void;
  removeSong: (id: string) => void;
  toggleLike: (id: string) => void;
  createPlaylist: (name: string, description?: string) => void;
  deletePlaylist: (id: string) => void;
  addToPlaylist: (playlistId: string, song: Song) => void;
  removeFromPlaylist: (playlistId: string, songId: string) => void;
  downloadSong: (song: Song, quality: Song['quality']) => void;
  cancelDownload: (songId: string) => void;
  pauseDownload: (songId: string) => void;
  resumeDownload: (songId: string) => void;
  likedSongs: Song[];
}

export const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);

  const likedSongs = songs.filter(s => s.liked);

  const addSong = useCallback((song: Song) => {
    setSongs(prev => prev.find(s => s.id === song.id) ? prev : [song, ...prev]);
  }, []);

  const removeSong = useCallback((id: string) => setSongs(prev => prev.filter(s => s.id !== id)), []);

  const toggleLike = useCallback((id: string) => {
    setSongs(prev => prev.map(s => s.id === id ? { ...s, liked: !s.liked } : s));
  }, []);

  const createPlaylist = useCallback((name: string, description?: string) => {
    setPlaylists(prev => [...prev, {
      id: `pl_${Date.now()}`,
      name, description, songs: [],
      createdAt: Date.now(), updatedAt: Date.now(),
    }]);
  }, []);

  const deletePlaylist = useCallback((id: string) => setPlaylists(prev => prev.filter(p => p.id !== id)), []);

  const addToPlaylist = useCallback((playlistId: string, song: Song) => {
    setPlaylists(prev => prev.map(p =>
      p.id === playlistId && !p.songs.find(s => s.id === song.id)
        ? { ...p, songs: [...p.songs, song], updatedAt: Date.now() }
        : p
    ));
  }, []);

  const removeFromPlaylist = useCallback((playlistId: string, songId: string) => {
    setPlaylists(prev => prev.map(p =>
      p.id === playlistId ? { ...p, songs: p.songs.filter(s => s.id !== songId), updatedAt: Date.now() } : p
    ));
  }, []);

  const downloadSong = useCallback((song: Song, quality: Song['quality']) => {
    setDownloads(prev => {
      if (prev.find(d => d.songId === song.id)) return prev;
      return [...prev, { songId: song.id, progress: 0, status: 'downloading', quality, speed: '2.4 MB/s', size: '8.4 MB', eta: '4s' }];
    });
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 18 + 7;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setDownloads(prev => prev.map(d => d.songId === song.id ? { ...d, progress: 100, status: 'completed', speed: undefined, eta: undefined } : d));
        setSongs(prev => prev.map(s => s.id === song.id ? { ...s, downloaded: true, quality } : s));
      } else {
        const remaining = Math.ceil((100 - progress) / 18);
        setDownloads(prev => prev.map(d => d.songId === song.id && d.status === 'downloading' ? { ...d, progress, eta: `${remaining}s` } : d));
      }
    }, 350);
  }, []);

  const cancelDownload = useCallback((songId: string) => setDownloads(prev => prev.filter(d => d.songId !== songId)), []);

  const pauseDownload = useCallback((songId: string) => {
    setDownloads(prev => prev.map(d => d.songId === songId && d.status === 'downloading' ? { ...d, status: 'paused' } : d));
  }, []);

  const resumeDownload = useCallback((songId: string) => {
    setDownloads(prev => prev.map(d => d.songId === songId && d.status === 'paused' ? { ...d, status: 'downloading' } : d));
  }, []);

  return (
    <LibraryContext.Provider value={{
      songs, playlists, downloads, likedSongs,
      addSong, removeSong, toggleLike,
      createPlaylist, deletePlaylist, addToPlaylist, removeFromPlaylist,
      downloadSong, cancelDownload, pauseDownload, resumeDownload,
    }}>
      {children}
    </LibraryContext.Provider>
  );
}
