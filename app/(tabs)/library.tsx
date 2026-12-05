// Mr.Charan — VibeRx audio library
import React, { useState, useCallback, useMemo } from 'react';
import {
  View, ScrollView, Pressable, StyleSheet, FlatList,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSize, FontWeight, FontFamily, BorderRadius } from '@/constants/theme';
import { SongRow } from '@/components/ui/SongRow';
import { SongOptionsModal } from '@/components/modals/SongOptionsModal';
import { AddSongModal } from '@/components/modals/AddSongModal';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { usePlayer } from '@/hooks/usePlayer';
import { useLibrary } from '@/hooks/useLibrary';
import { getAlbumsFromSongs, getArtistsFromSongs, getTotalDuration } from '@/services/musicService';
import { Song } from '@/types/music';
import * as MediaLibrary from 'expo-media-library';
import { Text } from '@/components/ui/AppText';

type LibTab = 'Songs' | 'Albums' | 'Artists' | 'Playlists' | 'Favorites';
const LIB_TABS: LibTab[] = ['Songs', 'Albums', 'Artists', 'Playlists', 'Favorites'];

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const { currentSong, playSong, showPlayer } = usePlayer();
  const { songs, playlists, likedSongs, createPlaylist, addSong } = useLibrary();
  const [activeTab, setActiveTab] = useState<LibTab>('Songs');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [sortBy, setSortBy] = useState<'title' | 'artist' | 'plays'>('title');
  const [showSortMenu, setShowSortMenu] = useState(false);

  const albums = useMemo(() => getAlbumsFromSongs(songs), [songs]);
  const artists = useMemo(() => getArtistsFromSongs(songs), [songs]);

  const sortedSongs = useMemo(() => {
    const list = [...songs];
    if (sortBy === 'title') return list.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'artist') return list.sort((a, b) => a.artist.localeCompare(b.artist));
    if (sortBy === 'plays') return list.sort((a, b) => b.plays - a.plays);
    return list;
  }, [songs, sortBy]);

  const handleSongPress = useCallback((song: Song, queue: Song[]) => { playSong(song, queue); }, [playSong]);
  const handleMorePress = useCallback((song: Song) => { setSelectedSong(song); setShowOptions(true); }, []);

  const renderSongs = (list: Song[]) => (
    <FlatList
      data={list}
      keyExtractor={s => s.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.listContent, showPlayer && { paddingBottom: 90 }]}
      renderItem={({ item, index }) => (
        <SongRow
          song={item}
          onPress={() => handleSongPress(item, list)}
          onMorePress={() => handleMorePress(item)}
          isPlaying={currentSong?.id === item.id}
          showIndex
          index={index}
        />
      )}
      ListHeaderComponent={() => (
        <View style={styles.listStats}>
          <Text style={styles.listStatsText}>{list.length} songs · {getTotalDuration(list)}</Text>
          <Pressable
            onPress={() => list[0] && handleSongPress(list[0], list)}
            style={({ pressed }) => [styles.shuffleBtn, pressed && { opacity: 0.8 }]}
          >
            <MaterialIcons name="shuffle" size={16} color={Colors.textOnPrimary} />
            <Text style={styles.shuffleBtnText}>Shuffle All</Text>
          </Pressable>
        </View>
      )}
      ListEmptyComponent={() => (
        <View style={styles.empty}>
          <Image source={require('@/assets/images/viberx-empty.svg')} style={styles.emptyImg} contentFit="contain" />
          <Text style={styles.emptyTitle}>No songs yet</Text>
          <Text style={styles.emptySub}>Add songs using the + button</Text>
        </View>
      )}
    />
  );

  const scanDeviceMedia = useCallback(async () => {
    const permission = await MediaLibrary.requestPermissionsAsync();
    if (!permission.granted) return;

    const assets = await MediaLibrary.getAssetsAsync({
      mediaType: MediaLibrary.MediaType.audio,
      first: 500,
      sortBy: MediaLibrary.SortBy.creationTime,
    });

    assets.assets.forEach(asset => {
      const title = asset.filename.replace(/\.[^/.]+$/, '') || 'Local Media';
      addSong({
        id: `device_${asset.id}`,
        title,
        artist: 'Local Audio',
        album: 'Device Library',
        duration: Math.floor(asset.duration || 0),
        artwork: asset.uri,
        url: asset.uri,
        downloaded: true,
        mediaType: 'audio',
        quality: 'original',
        liked: false,
        plays: 0,
        source: 'local',
      });
    });
  }, [addSong]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Audio</Text>
        <View style={styles.headerActions}>
          {activeTab === 'Songs' && (
            <Pressable
              onPress={() => setShowSortMenu(!showSortMenu)}
              style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.7 }]}
            >
              <MaterialIcons name="sort" size={20} color={Colors.textSecondary} />
            </Pressable>
          )}
          <Pressable
            onPress={() => setShowAddModal(true)}
            style={({ pressed }) => [styles.headerBtnPrimary, pressed && { opacity: 0.8 }]}
          >
            <MaterialIcons name="add" size={20} color={Colors.textOnPrimary} />
          </Pressable>
          {activeTab === 'Playlists' && (
            <Pressable
              onPress={() => createPlaylist('New Playlist')}
              style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.7 }]}
            >
              <MaterialIcons name="playlist-add" size={20} color={Colors.primary} />
            </Pressable>
          )}
          <Pressable
            onPress={scanDeviceMedia}
            style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.7 }]}
          >
            <MaterialIcons name="folder-open" size={20} color={Colors.primary} />
          </Pressable>
        </View>
      </View>

      {/* Sort Menu */}
      {showSortMenu && (
        <View style={styles.sortMenu}>
          {(['title', 'artist', 'plays'] as const).map(s => (
            <Pressable
              key={s}
              onPress={() => { setSortBy(s); setShowSortMenu(false); }}
              style={[styles.sortOption, sortBy === s && styles.sortOptionActive]}
            >
              <Text style={[styles.sortOptionText, sortBy === s && { color: Colors.primary }]}>
                {s === 'title' ? 'Title A-Z' : s === 'artist' ? 'Artist A-Z' : 'Most Played'}
              </Text>
              {sortBy === s && <MaterialIcons name="check" size={16} color={Colors.primary} />}
            </Pressable>
          ))}
        </View>
      )}

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBarContent}>
          {LIB_TABS.map(tab => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
              {tab === 'Favorites' && likedSongs.length > 0 && (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>{likedSongs.length}</Text>
                </View>
              )}
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Content */}
      {activeTab === 'Songs' && renderSongs(sortedSongs)}
      {activeTab === 'Favorites' && renderSongs(likedSongs)}

      {activeTab === 'Albums' && (
        <FlatList
          data={albums}
          keyExtractor={a => a.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, showPlayer && { paddingBottom: 90 }]}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.albumRow, pressed && styles.pressed]}
              onPress={() => item.songs[0] && handleSongPress(item.songs[0], item.songs)}
            >
              <Image source={{ uri: item.artwork }} style={styles.albumArt} contentFit="cover" transition={200} />
              <View style={styles.albumInfo}>
                <Text style={styles.albumTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.albumSub}>{item.artist} · {item.songs.length} songs</Text>
                {item.year && <Text style={styles.albumYear}>{item.year}</Text>}
              </View>
              <Pressable
                onPress={() => item.songs[0] && handleSongPress(item.songs[0], item.songs)}
                style={({ pressed }) => [styles.albumPlayBtn, pressed && { opacity: 0.7 }]}
              >
                <MaterialIcons name="play-arrow" size={20} color={Colors.textOnPrimary} />
              </Pressable>
            </Pressable>
          )}
        />
      )}

      {activeTab === 'Artists' && (
        <FlatList
          data={artists}
          keyExtractor={a => a.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, showPlayer && { paddingBottom: 90 }]}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.artistRow, pressed && styles.pressed]}
              onPress={() => item.songs[0] && handleSongPress(item.songs[0], item.songs)}
            >
              <Image source={{ uri: item.image }} style={styles.artistArt} contentFit="cover" transition={200} />
              <View style={styles.artistInfo}>
                <Text style={styles.artistName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.artistSub}>{item.songs.length} songs</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={Colors.textMuted} />
            </Pressable>
          )}
        />
      )}

      {activeTab === 'Playlists' && (
        <FlatList
          data={playlists}
          keyExtractor={p => p.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, showPlayer && { paddingBottom: 90 }]}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.playlistRow, pressed && styles.pressed]}
              onPress={() => item.songs[0] && handleSongPress(item.songs[0], item.songs)}
            >
              <View style={styles.playlistArtGrid}>
                {item.songs.slice(0, 4).map((s, i) => (
                  <Image key={i} source={{ uri: s.artwork }} style={styles.playlistGridPiece} contentFit="cover" />
                ))}
                {item.songs.length === 0 && (
                  <View style={styles.playlistEmpty}>
                    <MaterialIcons name="queue-music" size={24} color={Colors.textMuted} />
                  </View>
                )}
              </View>
              <View style={styles.playlistInfo}>
                <View style={styles.playlistTitleRow}>
                  <Text style={styles.playlistName} numberOfLines={1}>{item.name}</Text>
                  {item.isAI && <MaterialIcons name="auto-awesome" size={14} color={Colors.primary} />}
                </View>
                <Text style={styles.playlistSub}>{item.songs.length} songs{item.description ? ` · ${item.description}` : ''}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={Colors.textMuted} />
            </Pressable>
          )}
          ListEmptyComponent={() => (
            <View style={styles.empty}>
              <MaterialIcons name="playlist-play" size={56} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No playlists yet</Text>
            </View>
          )}
        />
      )}

      {/* Mini Player */}
      {showPlayer && (
        <View style={[styles.miniPlayerWrapper, { marginBottom: insets.bottom > 0 ? 0 : Spacing.xs }]}>
          <MiniPlayer />
        </View>
      )}

      <SongOptionsModal song={selectedSong} visible={showOptions} onClose={() => setShowOptions(false)} />
      <AddSongModal visible={showAddModal} onClose={() => setShowAddModal(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  title: { color: Colors.textPrimary, fontSize: FontSize.display, fontWeight: FontWeight.black, fontFamily: FontFamily.black },
  headerActions: { flexDirection: 'row', gap: Spacing.xs },
  headerBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: Colors.surfaceHighlight,
    alignItems: 'center', justifyContent: 'center',
  },
  headerBtnPrimary: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  sortMenu: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.xs,
  },
  sortOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, minHeight: 44,
  },
  sortOptionActive: { backgroundColor: Colors.primaryUltraSoft },
  sortOptionText: { color: Colors.textSecondary, fontSize: FontSize.md, fontFamily: FontFamily.regular },
  tabBar: { height: 48, marginBottom: Spacing.xs },
  tabBarContent: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, gap: Spacing.xs,
  },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, height: 36,
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
  tabTextActive: { color: Colors.textOnPrimary, fontWeight: FontWeight.semibold },
  tabBadge: {
    backgroundColor: Colors.primaryDim, borderRadius: BorderRadius.full,
    paddingHorizontal: 5, paddingVertical: 1, minWidth: 18, alignItems: 'center',
  },
  tabBadgeText: { color: Colors.textOnPrimary, fontSize: 10, fontWeight: FontWeight.bold },
  listContent: { paddingBottom: Spacing.lg },
  listStats: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  listStatsText: { color: Colors.textMuted, fontSize: FontSize.sm, fontFamily: FontFamily.regular },
  shuffleBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.primary, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md, paddingVertical: 7,
  },
  shuffleBtnText: { color: Colors.textOnPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold },
  empty: { alignItems: 'center', paddingTop: 60, gap: Spacing.sm },
  emptyImg: { width: 120, height: 120 },
  emptyTitle: { color: Colors.textSecondary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold, fontFamily: FontFamily.semibold },
  emptySub: { color: Colors.textMuted, fontSize: FontSize.sm, fontFamily: FontFamily.regular },
  pressed: { opacity: 0.75 },
  albumRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.md, minHeight: 72,
  },
  albumArt: { width: 60, height: 60, borderRadius: BorderRadius.sm },
  albumInfo: { flex: 1, gap: 3 },
  albumTitle: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.semibold, fontFamily: FontFamily.semibold },
  albumSub: { color: Colors.textSecondary, fontSize: FontSize.xs, fontFamily: FontFamily.regular },
  albumYear: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular },
  albumPlayBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  artistRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.md, minHeight: 68,
  },
  artistArt: { width: 54, height: 54, borderRadius: 27 },
  artistInfo: { flex: 1, gap: 3 },
  artistName: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
  artistSub: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular },
  playlistRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.md, minHeight: 72,
  },
  playlistArtGrid: {
    width: 56, height: 56, flexWrap: 'wrap', flexDirection: 'row',
    borderRadius: BorderRadius.sm, overflow: 'hidden',
  },
  playlistGridPiece: { width: 28, height: 28 },
  playlistEmpty: {
    width: 56, height: 56, backgroundColor: Colors.surfaceHighlight,
    alignItems: 'center', justifyContent: 'center',
  },
  playlistInfo: { flex: 1, gap: 3 },
  playlistTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  playlistName: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
  playlistSub: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular },
  miniPlayerWrapper: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});
