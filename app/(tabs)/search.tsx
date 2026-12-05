// Mr.Charan — VibeRx search
import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { TextInput as NativeTextInput } from 'react-native';
import {
  View, Pressable, FlatList,
  StyleSheet, ScrollView, ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, FontSize, FontWeight, FontFamily, BorderRadius, Shadows } from '@/constants/theme';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { usePlayer } from '@/hooks/usePlayer';
import { useAurora } from '@/hooks/useAurora';
import { UnifiedTrack } from '@/services/platformProxies';
import { Song } from '@/types/music';
import { Text } from '@/components/ui/AppText';
import { TextInput } from '@/components/ui/AppTextInput';

// ─── Platform config ─────────────────────────────────────────────────────────
const PLATFORMS: Array<{ id: string; label: string; color: string; icon: string; lib: 'material' | 'community' }> = [
  { id: 'all',          label: 'All',           color: Colors.primary,   icon: 'apps',        lib: 'material' },
  { id: 'spotify',      label: 'Spotify',       color: '#1DB954',        icon: 'spotify',     lib: 'community' },
  { id: 'apple_music',  label: 'Apple',         color: '#FC3C44',        icon: 'apple',       lib: 'community' },
  { id: 'youtube_music',label: 'YouTube',       color: '#FF0000',        icon: 'youtube',     lib: 'community' },
  { id: 'soundcloud',   label: 'SoundCloud',    color: '#FF5500',        icon: 'soundcloud',  lib: 'community' },
  { id: 'deezer',       label: 'Deezer',        color: '#A238FF',        icon: 'music-circle',lib: 'community' },
  { id: 'tidal',        label: 'TIDAL',         color: '#CCCCCC',        icon: 'music-note',  lib: 'community' },
  { id: 'jiosaavn',     label: 'JioSaavn',      color: '#2BC5B4',        icon: 'music',       lib: 'material' },
];

const DISCOVER_CATEGORIES = [
  { id: 'bollywood',   label: 'Bollywood',  emoji: '🎬', color: '#FF6B35' },
  { id: 'pop',         label: 'Pop',        emoji: '🎵', color: '#CE93D8' },
  { id: 'hip-hop',     label: 'Hip-Hop',    emoji: '🎤', color: '#4FC3F7' },
  { id: 'rock',        label: 'Rock',       emoji: '🎸', color: '#EF5350' },
  { id: 'electronic',  label: 'Electronic', emoji: '⚡', color: '#66BB6A' },
  { id: 'classical',   label: 'Classical',  emoji: '🎻', color: '#FFD700' },
  { id: 'jazz',        label: 'Jazz',       emoji: '🎺', color: '#FF9800' },
  { id: 'rnb',         label: 'R&B',        emoji: '🎹', color: '#F48FB1' },
  { id: 'indie',       label: 'Indie',      emoji: '🌿', color: '#A5D6A7' },
  { id: 'metal',       label: 'Metal',      emoji: '🤘', color: '#9E9E9E' },
  { id: 'k-pop',       label: 'K-Pop',      emoji: '🌟', color: '#FF69B4' },
  { id: 'lo-fi',       label: 'Lo-Fi',      emoji: '🌙', color: '#9CAFB7' },
];

const MOODS = [
  { label: 'Happy',     emoji: '😊', query: 'happy upbeat' },
  { label: 'Sad',       emoji: '😢', query: 'sad emotional' },
  { label: 'Chill',     emoji: '😌', query: 'chill relaxing' },
  { label: 'Energetic', emoji: '⚡', query: 'energetic workout' },
  { label: 'Romantic',  emoji: '❤️', query: 'romantic love' },
  { label: 'Focus',     emoji: '🎯', query: 'focus study instrumental' },
];

// ─── Platform Icon ────────────────────────────────────────────────────────────
function PlatformIcon({ id, color, size = 14 }: { id: string; color: string; size?: number }) {
  const p = PLATFORMS.find(x => x.id === id);
  if (!p) return <MaterialIcons name="music-note" size={size} color={color} />;
  if (p.lib === 'community') return <MaterialCommunityIcons name={p.icon as any} size={size} color={color} />;
  return <MaterialIcons name={p.icon as any} size={size} color={color} />;
}

function getPlatformColor(source: string): string {
  return PLATFORMS.find(p => p.id === source)?.color || Colors.textMuted;
}

// ─── Track Card ───────────────────────────────────────────────────────────────
function TrackCard({ track, onPress, isPlaying }: { track: UnifiedTrack; onPress: () => void; isPlaying: boolean }) {
  const pColor = getPlatformColor(track.source);
  const minutes = Math.floor(track.duration / 60);
  const seconds = Math.floor(track.duration % 60);
  const durStr = track.duration > 0 ? `${minutes}:${seconds.toString().padStart(2, '0')}` : '';

  return (
    <Pressable
      style={({ pressed }) => [tcStyles.row, isPlaying && tcStyles.rowActive, pressed && { backgroundColor: Colors.surfaceHighlight }]}
      onPress={onPress}
    >
      <View style={tcStyles.artWrap}>
        <Image
          source={{ uri: track.coverArt }}
          style={tcStyles.art}
          contentFit="cover"
          transition={200}
        />
        {isPlaying && (
          <View style={tcStyles.playingOverlay}>
            <MaterialIcons name="equalizer" size={18} color={Colors.primary} />
          </View>
        )}
      </View>
      <View style={tcStyles.info}>
        <Text style={[tcStyles.title, isPlaying && { color: Colors.primary }]} numberOfLines={1}>
          {track.title}
        </Text>
        <Text style={tcStyles.artist} numberOfLines={1}>{track.artist}</Text>
        <Text style={tcStyles.album} numberOfLines={1}>{track.album}</Text>
      </View>
      <View style={tcStyles.right}>
        {/* Source badge */}
        <View style={[tcStyles.sourceBadge, { backgroundColor: pColor + '22', borderColor: pColor + '55' }]}>
          <PlatformIcon id={track.source} color={pColor} size={11} />
        </View>
        {durStr ? <Text style={tcStyles.dur}>{durStr}</Text> : null}
        <Pressable style={tcStyles.playBtn} onPress={onPress} hitSlop={8}>
          <MaterialIcons name={isPlaying ? 'pause' : 'play-arrow'} size={18} color={Colors.primary} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const tcStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
    minHeight: 68,
  },
  rowActive: { backgroundColor: Colors.primaryUltraSoft },
  artWrap: { position: 'relative' },
  art: { width: 52, height: 52, borderRadius: BorderRadius.sm },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: BorderRadius.sm,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1, gap: 2 },
  title: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold, fontFamily: FontFamily.semibold },
  artist: { color: Colors.textSecondary, fontSize: FontSize.xs, fontFamily: FontFamily.regular },
  album: { color: Colors.textMuted, fontSize: 10, fontFamily: FontFamily.regular },
  right: { alignItems: 'center', gap: 5, minWidth: 40 },
  sourceBadge: {
    width: 26, height: 26, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  dur: { color: Colors.textMuted, fontSize: 9, fontFamily: FontFamily.regular },
  playBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.primaryDim,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { currentSong, playSong, showPlayer } = usePlayer();
  const {
    search, searchResults, isSearching, trendingTracks,
    isLoadingTrending, trackToSong, playTrack,
  } = useAurora();

  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [isFocused, setIsFocused] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const inputRef = useRef<NativeTextInput>(null);

  const handleSearch = useCallback((text: string) => {
    setQuery(text);
    search(text);
    setSourceFilter('all');
  }, [search]);

  const clearSearch = useCallback(() => {
    setQuery('');
    search('');
    setSourceFilter('all');
    inputRef.current?.focus();
  }, [search]);

  const handlePlayTrack = useCallback(async (track: UnifiedTrack) => {
    setPlayingId(track.id);
    const song = trackToSong(track);
    const allSongs = (searchResults.length > 0 ? searchResults : trendingTracks).map(t => trackToSong(t));
    playSong(song, allSongs);
    try {
      await playTrack(track, searchResults.length > 0 ? searchResults : trendingTracks);
    } catch (e) {
      // Handled gracefully
    }
  }, [trackToSong, playSong, playTrack, searchResults, trendingTracks]);

  const handleCategorySearch = useCallback((catId: string) => {
    handleSearch(catId);
    inputRef.current?.blur();
  }, [handleSearch]);

  // Filter results by selected platform
  const filteredResults = sourceFilter === 'all'
    ? searchResults
    : searchResults.filter(r => r.source === sourceFilter);

  const isInSearch = query.length > 0;

  // Count by platform for badges
  const platformCounts: Record<string, number> = {};
  for (const r of searchResults) {
    platformCounts[r.source] = (platformCounts[r.source] || 0) + 1;
  }
  platformCounts['all'] = searchResults.length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>Search</Text>
        <Text style={styles.subtitle}>Across all streaming services</Text>
      </View>

      {/* ── Search Bar ── */}
      <View style={[styles.searchWrap, isFocused && styles.searchWrapFocused]}>
        <MaterialIcons name="search" size={22} color={isFocused ? Colors.primary : Colors.textMuted} />
        <TextInput
          ref={inputRef}
          style={styles.searchInput}
          placeholder="Songs, artists, albums..."
          placeholderTextColor={Colors.textMuted}
          value={query}
          onChangeText={handleSearch}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search music across all services"
        />
        {isSearching ? (
          <ActivityIndicator size="small" color={Colors.primary} />
        ) : query.length > 0 ? (
          <Pressable onPress={clearSearch} hitSlop={10}>
            <MaterialIcons name="close" size={18} color={Colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* ── Platform Filter Bar (show when searching) ── */}
      {isInSearch && (
        <View style={styles.platformBarWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.platformBarContent}
          >
            {PLATFORMS.map(p => {
              const count = platformCounts[p.id] || 0;
              const isActive = sourceFilter === p.id;
              if (p.id !== 'all' && count === 0) return null;
              return (
                <Pressable
                  key={p.id}
                  style={[
                    styles.platformChip,
                    isActive && { backgroundColor: p.color + '22', borderColor: p.color },
                    !isActive && { borderColor: Colors.border },
                  ]}
                  onPress={() => setSourceFilter(p.id)}
                >
                  {p.id !== 'all' && (
                    <View style={[styles.platformChipIcon, { backgroundColor: p.color + '22' }]}>
                      <PlatformIcon id={p.id} color={p.color} size={11} />
                    </View>
                  )}
                  {p.id === 'all' && (
                    <MaterialIcons name="apps" size={12} color={isActive ? Colors.primary : Colors.textMuted} />
                  )}
                  <Text style={[
                    styles.platformChipText,
                    isActive && { color: p.color, fontWeight: FontWeight.bold },
                  ]}>
                    {p.label}
                  </Text>
                  {count > 0 && (
                    <View style={[styles.platformChipCount, isActive && { backgroundColor: p.color }]}>
                      <Text style={[styles.platformChipCountText, isActive && { color: '#000' }]}>
                        {count > 99 ? '99+' : count}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* ── Results or Discover ── */}
      {isInSearch ? (
        <FlatList
          data={filteredResults}
          keyExtractor={t => t.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.list, showPlayer && { paddingBottom: 100 }]}
          renderItem={({ item }) => (
            <TrackCard
              track={item}
              onPress={() => handlePlayTrack(item)}
              isPlaying={playingId === item.id && currentSong?.id !== undefined}
            />
          )}
          ListHeaderComponent={() => (
            filteredResults.length > 0 ? (
              <View style={styles.resultsHeader}>
                <Text style={styles.resultsCount}>
                  {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
                  {sourceFilter !== 'all' ? ` on ${PLATFORMS.find(p => p.id === sourceFilter)?.label}` : ' across all services'}
                </Text>
              </View>
            ) : null
          )}
          ListEmptyComponent={() => (
            isSearching ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.loadingText}>Searching all services...</Text>
              </View>
            ) : (
              <View style={styles.emptyWrap}>
                <MaterialIcons name="search-off" size={56} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No results found</Text>
                <Text style={styles.emptySub}>
                  Try a different search term or switch platform filter
                </Text>
              </View>
            )
          )}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.discover, showPlayer && { paddingBottom: 100 }]}
        >
          {/* Browse Categories */}
          <Text style={styles.sectionTitle}>Browse Categories</Text>
          <View style={styles.categoryGrid}>
            {DISCOVER_CATEGORIES.map(cat => (
              <Pressable
                key={cat.id}
                style={({ pressed }) => [
                  styles.categoryCard,
                  { backgroundColor: cat.color + '22' },
                  pressed && { opacity: 0.8 },
                ]}
                onPress={() => handleCategorySearch(cat.id)}
              >
                <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                <Text style={[styles.categoryLabel, { color: cat.color }]}>{cat.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Search by Mood */}
          <Text style={styles.sectionTitle}>Search by Mood</Text>
          <View style={styles.moodGrid}>
            {MOODS.map(m => (
              <Pressable
                key={m.label}
                style={({ pressed }) => [styles.moodChip, pressed && { opacity: 0.8 }]}
                onPress={() => handleSearch(m.query)}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
                <Text style={styles.moodLabel}>{m.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Trending Tracks */}
          <View style={styles.trendingHeader}>
            <Text style={styles.sectionTitle}>Trending Now</Text>
            {isLoadingTrending && <ActivityIndicator size="small" color={Colors.primary} />}
          </View>
          {trendingTracks.slice(0, 10).map(track => (
            <TrackCard
              key={track.id}
              track={track}
              onPress={() => handlePlayTrack(track)}
              isPlaying={playingId === track.id}
            />
          ))}
        </ScrollView>
      )}

      {/* ── Mini Player ── */}
      {showPlayer && (
        <View style={styles.miniPlayerWrap}>
          <MiniPlayer />
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xs },
  title: { color: Colors.textPrimary, fontSize: FontSize.display, fontWeight: FontWeight.black, fontFamily: FontFamily.black },
  subtitle: { color: Colors.textMuted, fontSize: FontSize.sm, fontFamily: FontFamily.regular, marginTop: 2 },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    marginHorizontal: Spacing.md, marginBottom: Spacing.xs,
    backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md, minHeight: 50,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  searchWrapFocused: { borderColor: Colors.primaryDim },
  searchInput: {
    flex: 1, color: Colors.textPrimary, fontSize: FontSize.md, fontFamily: FontFamily.regular,
    includeFontPadding: false,
  },

  platformBarWrap: { height: 50, marginBottom: 2 },
  platformBarContent: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, gap: Spacing.xs,
  },
  platformChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: Spacing.sm, height: 34,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceHighlight,
    borderWidth: 1,
  },
  platformChipIcon: {
    width: 18, height: 18, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  platformChipText: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
  platformChipCount: {
    minWidth: 18, height: 18, borderRadius: 9,
    backgroundColor: Colors.surfaceGlass,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 4,
  },
  platformChipCountText: { color: Colors.textMuted, fontSize: 9, fontWeight: FontWeight.bold },

  list: { paddingBottom: Spacing.lg },
  resultsHeader: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  resultsCount: { color: Colors.textMuted, fontSize: FontSize.sm, fontFamily: FontFamily.regular },

  loadingWrap: { alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.sm, fontFamily: FontFamily.regular },
  emptyWrap: { alignItems: 'center', paddingTop: 80, gap: Spacing.sm, paddingHorizontal: Spacing.lg },
  emptyTitle: { color: Colors.textSecondary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold, fontFamily: FontFamily.semibold },
  emptySub: { color: Colors.textMuted, fontSize: FontSize.sm, fontFamily: FontFamily.regular, textAlign: 'center', lineHeight: 20 },

  discover: { paddingBottom: Spacing.xxl },
  sectionTitle: {
    color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold,
    paddingHorizontal: Spacing.md, marginTop: Spacing.lg, marginBottom: Spacing.sm,
  },
  trendingHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, marginTop: Spacing.lg, marginBottom: Spacing.sm,
  },

  categoryGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.md, gap: Spacing.sm,
  },
  categoryCard: {
    width: '30%',
    aspectRatio: 1.3,
    borderRadius: BorderRadius.lg,
    alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  categoryEmoji: { fontSize: 24 },
  categoryLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold },

  moodGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.md, gap: Spacing.sm,
  },
  moodChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceHighlight,
    borderWidth: 1, borderColor: Colors.border,
  },
  moodEmoji: { fontSize: 16 },
  moodLabel: { color: Colors.textSecondary, fontSize: FontSize.sm, fontFamily: FontFamily.regular },

  miniPlayerWrap: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});
