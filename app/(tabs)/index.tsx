// Mr.Charan — VibeRx home
import React, { useCallback } from 'react';
import {
  View, ScrollView, Pressable, StyleSheet, Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, FontSize, FontWeight, FontFamily, BorderRadius, Shadows } from '@/constants/theme';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { usePlayer } from '@/hooks/usePlayer';
import { useLibrary } from '@/hooks/useLibrary';
import { Song } from '@/types/music';
import { Text } from '@/components/ui/AppText';

const { width: SW } = Dimensions.get('window');

// ─── Platform data ──────────────────────────────────────────────────────────
const PLATFORMS = [
  { id: 'spotify',   name: 'Spotify',       color: '#1DB954', bg: '#0d2e18', icon: 'spotify' },
  { id: 'apple',     name: 'Apple Music',   color: '#FC3C44', bg: '#2e0d10', logo: null, icon: 'apple' },
  { id: 'youtube',   name: 'YouTube Music', color: '#FF0000', bg: '#2e0d0d', logo: null, icon: 'youtube' },
  { id: 'soundcloud',name: 'SoundCloud',    color: '#FF5500', bg: '#2e1a0d', logo: null, icon: 'soundcloud' },
  { id: 'tidal',     name: 'TIDAL',         color: '#CCCCCC', bg: '#1a1a1a', logo: null, icon: 'music-note' },
  { id: 'deezer',    name: 'Deezer',        color: '#A238FF', bg: '#1e0d2e', logo: null, icon: 'music-circle' },
];

const FOR_YOU_PLAYLISTS = [
  { id: '1', title: 'Daily Mix 01', src: require('@/assets/images/viberx-daily-mix.svg') },
  { id: '2', title: 'Chill Vibes', src: require('@/assets/images/viberx-chill.svg') },
  { id: '3', title: 'Top Hits 2024', src: require('@/assets/images/viberx-top-hits.svg') },
  { id: '4', title: 'Workout Motivation', src: require('@/assets/images/viberx-workout.svg') },
];

// ─── Platform icon helper ────────────────────────────────────────────────────
function PlatformIcon({ id, color, size = 28 }: { id: string; color: string; size?: number }) {
  const iconMap: Record<string, { lib: 'material' | 'community'; name: string }> = {
    spotify:    { lib: 'community', name: 'spotify' },
    apple:      { lib: 'community', name: 'apple' },
    youtube:    { lib: 'material',  name: 'play-circle-filled' },
    soundcloud: { lib: 'community', name: 'soundcloud' },
    tidal:      { lib: 'community', name: 'music-note' },
    deezer:     { lib: 'community', name: 'music-circle' },
  };
  const entry = iconMap[id];
  if (!entry) return <MaterialIcons name="music-note" size={size} color={color} />;
  if (entry.lib === 'community') {
    return <MaterialCommunityIcons name={entry.name as any} size={size} color={color} />;
  }
  return <MaterialIcons name={entry.name as any} size={size} color={color} />;
}

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { playSong, showPlayer } = usePlayer();
  const { songs } = useLibrary();

  const handlePlay = useCallback((song: Song, queue: Song[]) => playSong(song, queue), [playSong]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* ── Header ───────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerLogo}>
          <Image
            source={require('@/assets/images/VibeRx Logo.png')}
            style={styles.logoImg}
            contentFit="contain"
            transition={200}
          />
          <Text style={styles.logoText}>VIBERX™</Text>
        </View>
        <Pressable style={({ pressed }) => [styles.waveBtn, pressed && { opacity: 0.7 }]}>
          <MaterialCommunityIcons name="waveform" size={20} color={Colors.primary} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, showPlayer && { paddingBottom: 104 }]}
      >
        {/* ── Hero ─────────────────────────────────────────── */}
        <View style={styles.hero}>
          {/* Background aurora image on right */}
          <Image
            source={require('@/assets/images/viberx-hero.svg')}
            style={styles.heroBgImg}
            contentFit="cover"
            transition={400}
          />
          {/* Gradient mask to blend left side into black */}
          <LinearGradient
            colors={['#050505', '#050505', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.heroGradient}
          />
          <LinearGradient
            colors={['transparent', '#050505']}
            start={{ x: 0, y: 0.6 }}
            end={{ x: 0, y: 1 }}
            style={styles.heroGradientBottom}
          />

          {/* Hero copy */}
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>One App.{'\n'}Every Vibe.</Text>
            <Text style={styles.heroSub}>Your local media, and online{'\n'}platforms — together.</Text>

            {/* Feature badges */}
            <View style={styles.featureRow}>
              <FeatureBadge icon="bolt" label={'Instant\nStreaming'} />
              <FeatureBadge icon="all-inclusive" label={'Seamless\nPlayback'} />
              <FeatureBadge icon="public" label={'Universal\nAccess'} />
            </View>

            {/* CTA */}
            <Pressable
              style={({ pressed }) => [styles.ctaBtn, pressed && { opacity: 0.85 }]}
              onPress={() => songs[0] && handlePlay(songs[0], songs)}
            >
              <LinearGradient
                colors={[Colors.primaryLight, Colors.primary, Colors.primaryDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ctaBtnGrad}
              >
                <MaterialIcons name="play-arrow" size={20} color="#050505" />
                <Text style={styles.ctaBtnText}>Start Listening Now</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        {/* ── All Services ─────────────────────────────────── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>
              <Text style={styles.cardTitleGold}>All Services.</Text>
              {'  One Place.'}
            </Text>
            <Pressable hitSlop={8}>
              <Text style={styles.viewAll}>View All  ›</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.platformRow}>
            {PLATFORMS.map(p => (
              <Pressable
                key={p.id}
                style={({ pressed }) => [styles.platformItem, pressed && { opacity: 0.75 }]}
              >
                <View style={[styles.platformCircle, { backgroundColor: p.bg }]}>
                  <PlatformIcon id={p.id} color={p.color} size={28} />
                </View>
                <Text style={styles.platformName}>{p.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* ── For You ──────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>For You</Text>
            <Pressable hitSlop={8}>
              <Text style={styles.viewAll}>View All  ›</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.forYouRow}>
            {FOR_YOU_PLAYLISTS.map((pl, i) => (
              <ForYouCard
                key={pl.id}
                title={pl.title}
                src={pl.src}
                onPress={() => songs[i] && handlePlay(songs[i], songs)}
              />
            ))}
          </ScrollView>
        </View>

        {/* ── Recently Played ───────────────────────────────── */}
        {songs.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Played</Text>
              <Pressable hitSlop={8}>
                <Text style={styles.viewAll}>View All  ›</Text>
              </Pressable>
            </View>
            {songs.slice(0, 4).map((song, idx) => (
              <RecentRow
                key={song.id}
                song={song}
                platform={PLATFORMS[idx % PLATFORMS.length]}
                onPress={() => handlePlay(song, songs)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* ── Mini Player ──────────────────────────────────────── */}
      {showPlayer && (
        <View style={styles.miniPlayerWrapper}>
          <MiniPlayer />
        </View>
      )}
    </View>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function FeatureBadge({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={fbStyles.wrap}>
      <MaterialIcons name={icon as any} size={20} color={Colors.primary} />
      <Text style={fbStyles.label}>{label}</Text>
    </View>
  );
}

function ForYouCard({ title, src, onPress }: { title: string; src: any; onPress: () => void }) {
  const CARD_W = (SW - Spacing.md * 2 - Spacing.sm * 3) / 2;
  return (
    <Pressable
      style={({ pressed }) => [fyStyles.card, { width: CARD_W }, pressed && { opacity: 0.85 }]}
      onPress={onPress}
    >
      <Image source={src} style={[fyStyles.art, { height: CARD_W * 1.25 }]} contentFit="cover" transition={200} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.85)']}
        style={fyStyles.overlay}
      />
      <View style={fyStyles.info}>
        <Text style={fyStyles.title} numberOfLines={2}>{title}</Text>
      </View>
      <Pressable style={fyStyles.playBtn} onPress={onPress}>
        <MaterialIcons name="play-arrow" size={18} color={Colors.textOnPrimary} />
      </Pressable>
    </Pressable>
  );
}

function RecentRow({ song, platform, onPress }: { song: Song; platform: typeof PLATFORMS[0]; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [rrStyles.row, pressed && { backgroundColor: Colors.surfaceHighlight }]}
      onPress={onPress}
    >
      <Image source={{ uri: song.artwork }} style={rrStyles.art} contentFit="cover" transition={200} />
      <View style={rrStyles.info}>
        <Text style={rrStyles.title} numberOfLines={1}>{song.title}</Text>
        <Text style={rrStyles.sub} numberOfLines={1}>{song.artist}</Text>
      </View>
      <View style={[rrStyles.platformDot, { backgroundColor: platform.bg }]}>
        <PlatformIcon id={platform.id} color={platform.color} size={16} />
      </View>
      <Pressable style={rrStyles.playBtn} onPress={onPress}>
        <MaterialIcons name="play-arrow" size={18} color={Colors.primary} />
      </Pressable>
      <Pressable hitSlop={8} style={rrStyles.moreBtn}>
        <MaterialIcons name="more-vert" size={18} color={Colors.textMuted} />
      </Pressable>
    </Pressable>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const fbStyles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 4, flex: 1 },
  label: { color: Colors.textSecondary, fontSize: 11, fontFamily: FontFamily.medium, textAlign: 'center', lineHeight: 15 },
});

const fyStyles = StyleSheet.create({
  card: { borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadows.card },
  art: { width: '100%', borderRadius: BorderRadius.lg },
  overlay: { ...StyleSheet.absoluteFillObject, borderRadius: BorderRadius.lg },
  info: { position: 'absolute', bottom: 44, left: Spacing.sm, right: Spacing.sm },
  title: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold, lineHeight: 20 },
  playBtn: {
    position: 'absolute', bottom: Spacing.sm, right: Spacing.sm,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.primaryDim,
  },
});

const rrStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    gap: Spacing.md, minHeight: 68,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  art: { width: 52, height: 52, borderRadius: BorderRadius.sm },
  info: { flex: 1, gap: 3 },
  title: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.semibold, fontFamily: FontFamily.semibold },
  sub: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular },
  platformDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  playBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.primaryDim,
  },
  moreBtn: { padding: 4 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  headerLogo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  logoImg: { width: 32, height: 32 },
  logoText: {
    color: Colors.primary, fontSize: FontSize.lg, fontWeight: FontWeight.black,
    fontFamily: FontFamily.black, letterSpacing: 3, marginLeft: 4,
  },
  waveBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },

  scroll: { paddingBottom: Spacing.xxl },

  // Hero
  hero: {
    height: 440,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  heroBgImg: {
    position: 'absolute', top: 0, right: 0,
    width: SW * 0.7,
    height: 440,
  },
  heroGradient: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 440,
  },
  heroGradientBottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 160,
  },
  heroContent: {
    position: 'absolute',
    top: 0, left: 0, bottom: 0,
    width: SW * 0.72,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    justifyContent: 'center',
    gap: Spacing.md,
  },
  heroTitle: {
    color: Colors.textPrimary,
    fontSize: 38,
    fontWeight: FontWeight.black,
    fontFamily: FontFamily.black,
    lineHeight: 44,
    letterSpacing: -1,
  },
  heroSub: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    lineHeight: 20,
  },
  featureRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  ctaBtn: {
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    ...Shadows.goldenSm,
    alignSelf: 'flex-start',
  },
  ctaBtnGrad: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
  },
  ctaBtnText: {
    color: '#050505',
    fontWeight: FontWeight.black,
    fontFamily: FontFamily.black,
    fontSize: FontSize.md,
    letterSpacing: 0.3,
  },

  // Services card
  card: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, marginBottom: Spacing.md,
  },
  cardTitle: {
    color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold,
  },
  cardTitleGold: { color: Colors.primary },
  viewAll: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
  platformRow: { paddingHorizontal: Spacing.md, gap: Spacing.md },
  platformItem: { alignItems: 'center', gap: Spacing.xs },
  platformCircle: {
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  platformName: { color: Colors.textMuted, fontSize: 10, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium, textAlign: 'center' },

  // Section
  section: { marginBottom: Spacing.lg },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, marginBottom: Spacing.sm,
  },
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold },
  forYouRow: { paddingHorizontal: Spacing.md, gap: Spacing.sm },

  // Mini player
  miniPlayerWrapper: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});
