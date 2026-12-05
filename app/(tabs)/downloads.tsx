// Mr.Charan — VibeRx explore
import React, { useState, useCallback, useEffect } from 'react';
import {
  View, ScrollView, Pressable, FlatList,
  StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadows } from '@/constants/theme';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { usePlayer } from '@/hooks/usePlayer';
import { useAurora } from '@/hooks/useAurora';
import { UnifiedTrack } from '@/services/platformProxies';
import { Text } from '@/components/ui/AppText';

// ─── Genre config ─────────────────────────────────────────────────────────────
const GENRES = [
  { id: 'pop',        label: 'Pop',       color: '#CE93D8', gradient: ['#2d1a3d', '#1a0a2e'] },
  { id: 'hip-hop',    label: 'Hip-Hop',   color: '#4FC3F7', gradient: ['#0d2233', '#050e1a'] },
  { id: 'rock',       label: 'Rock',      color: '#EF5350', gradient: ['#2e0d0d', '#1a0505'] },
  { id: 'electronic', label: 'Electronic',color: '#66BB6A', gradient: ['#0d2e10', '#051a08'] },
  { id: 'bollywood',  label: 'Bollywood', color: '#FF6B35', gradient: ['#2e1a0d', '#1a0a05'] },
  { id: 'classical',  label: 'Classical', color: '#FFD700', gradient: ['#2e2a00', '#1a1800'] },
  { id: 'jazz',       label: 'Jazz',      color: '#FF9800', gradient: ['#2e1e0d', '#1a1005'] },
  { id: 'rnb',        label: 'R&B',       color: '#F48FB1', gradient: ['#2e0d1e', '#1a0510'] },
  { id: 'k-pop',      label: 'K-Pop',     color: '#FF69B4', gradient: ['#2e0d1e', '#1a0510'] },
  { id: 'lo-fi',      label: 'Lo-Fi',     color: '#9CAFB7', gradient: ['#0d1a1e', '#050e10'] },
];

const MOODS = [
  { id: 'happy',     label: 'Happy',     emoji: '😊', color: '#FFD700', query: 'happy upbeat feel good' },
  { id: 'sad',       label: 'Sad',       emoji: '😢', color: '#4FC3F7', query: 'sad emotional heartbreak' },
  { id: 'chill',     label: 'Chill',     emoji: '😌', color: '#A5D6A7', query: 'chill relaxing ambient' },
  { id: 'energetic', label: 'Energetic', emoji: '⚡', color: '#EF5350', query: 'energetic workout pump' },
  { id: 'romantic',  label: 'Romantic',  emoji: '❤️', color: '#F48FB1', query: 'romantic love slow dance' },
  { id: 'focus',     label: 'Focus',     emoji: '🎯', color: '#CE93D8', query: 'focus study concentration' },
  { id: 'party',     label: 'Party',     emoji: '🎉', color: '#FF9800', query: 'party dance hits' },
  { id: 'sleep',     label: 'Sleep',     emoji: '🌙', color: '#9CAFB7', query: 'sleep calm meditation' },
];

const AI_MIXES = [
  { id: 'daily1', title: 'Daily Mix 1', sub: 'Based on your recent plays', art: require('@/assets/images/viberx-daily-mix.svg') },
  { id: 'chill', title: 'Chill Vibes', sub: 'Curated for relaxation', art: require('@/assets/images/viberx-chill.svg') },
  { id: 'tophits', title: 'Top Hits', sub: 'Trending worldwide', art: require('@/assets/images/viberx-top-hits.svg') },
  { id: 'workout', title: 'Workout Mode', sub: 'High energy picks', art: require('@/assets/images/viberx-workout.svg') },
];

// ─── Source badge colors ──────────────────────────────────────────────────────
function getSourceColor(source: string): string {
  const map: Record<string, string> = {
    spotify: '#1DB954', apple_music: '#FC3C44', youtube_music: '#FF0000',
    soundcloud: '#FF5500', deezer: '#A238FF', tidal: '#CCCCCC',
    jiosaavn: '#2BC5B4', gaana: '#E72C30',
  };
  return map[source] || Colors.textMuted;
}

// ─── Compact track row ────────────────────────────────────────────────────────
function TrendingRow({ track, rank, onPress, isPlaying }: {
  track: UnifiedTrack;
  rank: number;
  onPress: () => void;
  isPlaying: boolean;
}) {
  const sc = getSourceColor(track.source);
  return (
    <Pressable
      style={({ pressed }) => [trStyles.row, isPlaying && trStyles.rowActive, pressed && { opacity: 0.8 }]}
      onPress={onPress}
    >
      <Text style={[trStyles.rank, isPlaying && { color: Colors.primary }]}>{rank}</Text>
      <Image source={{ uri: track.coverArt }} style={trStyles.art} contentFit="cover" transition={150} />
      <View style={trStyles.info}>
        <Text style={[trStyles.title, isPlaying && { color: Colors.primary }]} numberOfLines={1}>{track.title}</Text>
        <Text style={trStyles.artist} numberOfLines={1}>{track.artist}</Text>
      </View>
      <View style={[trStyles.sourceDot, { backgroundColor: sc + '22', borderColor: sc + '55' }]}>
        {isPlaying
          ? <MaterialIcons name="equalizer" size={12} color={Colors.primary} />
          : <View style={[trStyles.sourceDotInner, { backgroundColor: sc }]} />
        }
      </View>
      <Pressable style={trStyles.playBtn} onPress={onPress} hitSlop={8}>
        <MaterialIcons name={isPlaying ? 'pause' : 'play-arrow'} size={18} color={Colors.primary} />
      </Pressable>
    </Pressable>
  );
}

const trStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
    minHeight: 62,
  },
  rowActive: { backgroundColor: Colors.primaryUltraSoft },
  rank: { color: Colors.textMuted, fontSize: FontSize.md, fontWeight: FontWeight.bold, width: 22, textAlign: 'center' },
  art: { width: 46, height: 46, borderRadius: BorderRadius.sm },
  info: { flex: 1, gap: 2 },
  title: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  artist: { color: Colors.textSecondary, fontSize: FontSize.xs },
  sourceDot: {
    width: 26, height: 26, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  sourceDotInner: { width: 8, height: 8, borderRadius: 4 },
  playBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.primaryDim,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { playSong, showPlayer, currentSong } = usePlayer();
  const {
    trendingTracks, isLoadingTrending, loadTrending,
    getMoodTracks, getGenreTracks, trackToSong, playTrack,
  } = useAurora();

  const [activeSection, setActiveSection] = useState<'trending' | 'genres' | 'moods'>('trending');
  const [genreResults, setGenreResults] = useState<UnifiedTrack[]>([]);
  const [activeGenre, setActiveGenre] = useState('');
  const [activeMood, setActiveMood] = useState('');
  const [moodResults, setMoodResults] = useState<UnifiedTrack[]>([]);
  const [isFetchingGenre, setIsFetchingGenre] = useState(false);
  const [isFetchingMood, setIsFetchingMood] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTrending();
    setRefreshing(false);
  }, [loadTrending]);

  const handlePlayTrack = useCallback(async (track: UnifiedTrack, queue: UnifiedTrack[]) => {
    setPlayingId(track.id);
    const song = trackToSong(track);
    const allSongs = queue.map(t => trackToSong(t));
    playSong(song, allSongs);
    try { await playTrack(track, queue); } catch (e) {}
  }, [trackToSong, playSong, playTrack]);

  const handleGenrePress = useCallback(async (genreId: string) => {
    if (activeGenre === genreId) { setActiveGenre(''); setGenreResults([]); return; }
    setActiveGenre(genreId);
    setIsFetchingGenre(true);
    setActiveSection('genres');
    try {
      const results = await getGenreTracks(genreId);
      setGenreResults(results);
    } finally {
      setIsFetchingGenre(false);
    }
  }, [activeGenre, getGenreTracks]);

  const handleMoodPress = useCallback(async (mood: typeof MOODS[0]) => {
    if (activeMood === mood.id) { setActiveMood(''); setMoodResults([]); return; }
    setActiveMood(mood.id);
    setIsFetchingMood(true);
    setActiveSection('moods');
    try {
      const results = await getMoodTracks(mood.query);
      setMoodResults(results);
    } finally {
      setIsFetchingMood(false);
    }
  }, [activeMood, getMoodTracks]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.subtitle}>Discover music from across the world</Text>
      </View>

      {/* ── Section Tabs ── */}
      <View style={styles.tabs}>
        {(['trending', 'genres', 'moods'] as const).map(tab => (
          <Pressable
            key={tab}
            style={[styles.tab, activeSection === tab && styles.tabActive]}
            onPress={() => setActiveSection(tab)}
          >
            <Text style={[styles.tabText, activeSection === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, showPlayer && { paddingBottom: 100 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* ── AI Daily Mixes ── */}
        <View style={styles.sectionHeader}>
          <MaterialIcons name="auto-awesome" size={16} color={Colors.primary} />
          <Text style={styles.sectionTitle}>AI Daily Mixes</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mixesRow}>
          {AI_MIXES.map((mix, i) => (
            <Pressable
              key={mix.id}
              style={({ pressed }) => [styles.mixCard, pressed && { opacity: 0.85 }]}
              onPress={() => trendingTracks[i * 3] && handlePlayTrack(trendingTracks[i * 3], trendingTracks)}
            >
              <Image source={mix.art} style={styles.mixArt} contentFit="cover" transition={200} />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.9)']}
                style={styles.mixOverlay}
              />
              <View style={styles.mixInfo}>
                <Text style={styles.mixTitle}>{mix.title}</Text>
                <Text style={styles.mixSub} numberOfLines={1}>{mix.sub}</Text>
              </View>
              <View style={styles.mixPlayBtn}>
                <MaterialIcons name="play-arrow" size={16} color={Colors.textOnPrimary} />
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* ── Trending Section ── */}
        {(activeSection === 'trending' || activeSection === 'genres' || activeSection === 'moods') && (
          <>
            {activeSection === 'trending' && (
              <>
                <View style={styles.sectionHeader}>
                  <MaterialIcons name="trending-up" size={16} color={Colors.primary} />
                  <Text style={styles.sectionTitle}>Trending Now</Text>
                  {isLoadingTrending && <ActivityIndicator size="small" color={Colors.primary} />}
                </View>
                {trendingTracks.slice(0, 20).map((track, idx) => (
                  <TrendingRow
                    key={track.id}
                    track={track}
                    rank={idx + 1}
                    onPress={() => handlePlayTrack(track, trendingTracks)}
                    isPlaying={playingId === track.id}
                  />
                ))}
                {isLoadingTrending && trendingTracks.length === 0 && (
                  <View style={styles.loadingWrap}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading trending tracks...</Text>
                  </View>
                )}
              </>
            )}

            {/* ── Genres ── */}
            {activeSection === 'genres' && (
              <>
                <View style={styles.sectionHeader}>
                  <MaterialIcons name="category" size={16} color={Colors.primary} />
                  <Text style={styles.sectionTitle}>Browse Genres</Text>
                </View>
                <View style={styles.genreGrid}>
                  {GENRES.map(g => (
                    <Pressable
                      key={g.id}
                      style={({ pressed }) => [
                        styles.genreCard,
                        { backgroundColor: activeGenre === g.id ? g.color + '44' : g.color + '1a' },
                        activeGenre === g.id && { borderColor: g.color },
                        pressed && { opacity: 0.8 },
                      ]}
                      onPress={() => handleGenrePress(g.id)}
                    >
                      <Text style={[styles.genreLabel, { color: g.color }]}>{g.label}</Text>
                    </Pressable>
                  ))}
                </View>

                {activeGenre && (
                  <>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>
                        {GENRES.find(g => g.id === activeGenre)?.label}
                      </Text>
                      {isFetchingGenre && <ActivityIndicator size="small" color={Colors.primary} />}
                    </View>
                    {genreResults.slice(0, 20).map((track, idx) => (
                      <TrendingRow
                        key={track.id}
                        track={track}
                        rank={idx + 1}
                        onPress={() => handlePlayTrack(track, genreResults)}
                        isPlaying={playingId === track.id}
                      />
                    ))}
                    {isFetchingGenre && genreResults.length === 0 && (
                      <View style={styles.loadingWrap}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                        <Text style={styles.loadingText}>Fetching {activeGenre} tracks...</Text>
                      </View>
                    )}
                  </>
                )}
              </>
            )}

            {/* ── Moods ── */}
            {activeSection === 'moods' && (
              <>
                <View style={styles.sectionHeader}>
                  <MaterialIcons name="mood" size={16} color={Colors.primary} />
                  <Text style={styles.sectionTitle}>Mood Playlists</Text>
                </View>
                <View style={styles.moodGrid}>
                  {MOODS.map(m => (
                    <Pressable
                      key={m.id}
                      style={({ pressed }) => [
                        styles.moodCard,
                        { borderColor: activeMood === m.id ? m.color : m.color + '44' },
                        activeMood === m.id && { backgroundColor: m.color + '22' },
                        pressed && { opacity: 0.8 },
                      ]}
                      onPress={() => handleMoodPress(m)}
                    >
                      <Text style={styles.moodEmoji}>{m.emoji}</Text>
                      <Text style={[styles.moodLabel, activeMood === m.id && { color: m.color }]}>
                        {m.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {activeMood && (
                  <>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>
                        {MOODS.find(m => m.id === activeMood)?.emoji}{' '}
                        {MOODS.find(m => m.id === activeMood)?.label} Vibes
                      </Text>
                      {isFetchingMood && <ActivityIndicator size="small" color={Colors.primary} />}
                    </View>
                    {moodResults.slice(0, 20).map((track, idx) => (
                      <TrendingRow
                        key={track.id}
                        track={track}
                        rank={idx + 1}
                        onPress={() => handlePlayTrack(track, moodResults)}
                        isPlaying={playingId === track.id}
                      />
                    ))}
                    {isFetchingMood && moodResults.length === 0 && (
                      <View style={styles.loadingWrap}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                        <Text style={styles.loadingText}>Curating mood playlist...</Text>
                      </View>
                    )}
                  </>
                )}
              </>
            )}
          </>
        )}
      </ScrollView>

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
  title: { color: Colors.textPrimary, fontSize: FontSize.display, fontWeight: FontWeight.black },
  subtitle: { color: Colors.textMuted, fontSize: FontSize.sm, marginTop: 2 },

  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.sm,
  },
  tab: {
    flex: 1, paddingVertical: Spacing.sm, alignItems: 'center',
    borderBottomWidth: 2, borderBottomColor: Colors.border,
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.primary, fontWeight: FontWeight.semibold },

  scroll: { paddingBottom: Spacing.xxl },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    paddingHorizontal: Spacing.md, marginTop: Spacing.lg, marginBottom: Spacing.sm,
  },
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, flex: 1 },

  // AI Mixes
  mixesRow: { paddingHorizontal: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xs },
  mixCard: {
    width: 160, height: 200, borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadows.card,
  },
  mixArt: { width: '100%', height: '100%' },
  mixOverlay: { ...StyleSheet.absoluteFillObject },
  mixInfo: { position: 'absolute', bottom: 40, left: Spacing.sm, right: Spacing.sm },
  mixTitle: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  mixSub: { color: Colors.textSecondary, fontSize: FontSize.xs, marginTop: 2 },
  mixPlayBtn: {
    position: 'absolute', bottom: Spacing.sm, right: Spacing.sm,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },

  // Genre grid
  genreGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.md, gap: Spacing.sm,
  },
  genreCard: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: 'transparent',
  },
  genreLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },

  // Mood grid
  moodGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.md, gap: Spacing.sm,
  },
  moodCard: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceHighlight,
    borderWidth: 1,
  },
  moodEmoji: { fontSize: 16 },
  moodLabel: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },

  loadingWrap: { alignItems: 'center', paddingVertical: Spacing.xxl, gap: Spacing.md },
  loadingText: { color: Colors.textMuted, fontSize: FontSize.sm },

  miniPlayerWrap: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});
