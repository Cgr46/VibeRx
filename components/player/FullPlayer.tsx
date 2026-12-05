// Mr.Charan — VibeRx
import React, { useState, memo, useRef, useCallback } from 'react';
import {
  View, Pressable, StyleSheet, Modal, ScrollView,
  Dimensions, Animated, PanResponder,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayer } from '@/hooks/usePlayer';
import { useLibrary } from '@/hooks/useLibrary';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadows } from '@/constants/theme';
import { formatDuration, getSongLyrics } from '@/services/musicService';
import { PLAYBACK_SPEEDS } from '@/constants/config';
import { Text } from '@/components/ui/AppText';

const { width } = Dimensions.get('window');
type PlayerTab = 'player' | 'lyrics' | 'queue';

export const FullPlayer = memo(function FullPlayer() {
  const insets = useSafeAreaInsets();
  const {
    currentSong, isPlaying, progress, duration, shuffle, repeat, queue, queueIndex,
    pauseResume, seekTo, nextSong, prevSong, toggleShuffle, toggleRepeat,
    playSong, showFullPlayer, setShowFullPlayer, playbackSpeed, setPlaybackSpeed,
    sleepTimer, setSleepTimer,
  } = usePlayer();
  const { toggleLike, songs } = useLibrary();
  const [activeTab, setActiveTab] = useState<PlayerTab>('player');
  const [showSpeedPicker, setShowSpeedPicker] = useState(false);
  const [showSleepTimer, setShowSleepTimer] = useState(false);

  // Animated vinyl rotation
  const rotation = useRef(new Animated.Value(0)).current;
  const rotationAnim = useRef<Animated.CompositeAnimation | null>(null);

  React.useEffect(() => {
    if (isPlaying) {
      rotationAnim.current = Animated.loop(
        Animated.timing(rotation, { toValue: 1, duration: 3000, useNativeDriver: true })
      );
      rotationAnim.current.start();
    } else {
      rotationAnim.current?.stop();
    }
  }, [isPlaying, rotation]);

  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  if (!currentSong || !showFullPlayer) return null;

  const currentTime = Math.floor(progress * duration);
  const lyrics = getSongLyrics(currentSong.id);
  const likedSong = songs.find(s => s.id === currentSong.id);
  const isLiked = likedSong?.liked || false;
  const repeatIcon = repeat === 'one' ? 'repeat-one' : 'repeat';
  const trackWidth = width - Spacing.lg * 2;

  const SLEEP_OPTIONS = [15, 30, 45, 60, 90];

  return (
    <Modal visible={showFullPlayer} animationType="slide" presentationStyle="fullScreen">
      <View style={[styles.container, { paddingTop: insets.top }]}>

        {/* Glow background */}
        <View style={[StyleSheet.absoluteFillObject, styles.bgGlow]} pointerEvents="none" />

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => setShowFullPlayer(false)} hitSlop={10} style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.6 }]}>
            <MaterialIcons name="keyboard-arrow-down" size={30} color={Colors.textPrimary} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>NOW PLAYING</Text>
            <Text style={styles.headerAlbum} numberOfLines={1}>{currentSong.album}</Text>
          </View>
          <Pressable hitSlop={10} style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.6 }]}>
            <MaterialIcons name="more-horiz" size={24} color={Colors.textPrimary} />
          </Pressable>
        </View>

        {/* Tab Pills */}
        <View style={styles.tabRow}>
          {(['player', 'lyrics', 'queue'] as PlayerTab[]).map(tab => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabPill, activeTab === tab && styles.tabPillActive]}
            >
              <Text style={[styles.tabPillText, activeTab === tab && styles.tabPillTextActive]}>
                {tab === 'player' ? 'Player' : tab === 'lyrics' ? 'Lyrics' : 'Queue'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ===== PLAYER TAB ===== */}
        {activeTab === 'player' && (
          <View style={styles.playerContent}>
            {/* Vinyl Record */}
            <View style={styles.vinylWrapper}>
              <View style={styles.vinylShadow}>
                <Animated.View style={[styles.vinylContainer, { transform: [{ rotate: spin }] }]}>
                  <Image source={{ uri: currentSong.artwork }} style={styles.vinylArt} contentFit="cover" transition={300} />
                  <View style={styles.vinylCenter}>
                    <View style={styles.vinylDot} />
                  </View>
                  {/* Vinyl grooves */}
                  <View style={[styles.vinylGroove, { width: 220, height: 220, borderRadius: 110 }]} />
                  <View style={[styles.vinylGroove, { width: 190, height: 190, borderRadius: 95 }]} />
                  <View style={[styles.vinylGroove, { width: 160, height: 160, borderRadius: 80 }]} />
                </Animated.View>
              </View>
              {isPlaying && (
                <View style={styles.playingBadge}>
                  <MaterialIcons name="graphic-eq" size={14} color={Colors.textOnPrimary} />
                  <Text style={styles.playingBadgeText}>PLAYING</Text>
                </View>
              )}
            </View>

            {/* Song Info */}
            <View style={styles.songInfoRow}>
              <View style={styles.songTexts}>
                <Text style={styles.songTitle} numberOfLines={1}>{currentSong.title}</Text>
                <Text style={styles.songArtist} numberOfLines={1}>{currentSong.artist}</Text>
              </View>
              <View style={styles.songActions}>
                <Pressable onPress={() => toggleLike(currentSong.id)} hitSlop={8}
                  style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.6 }]}>
                  <MaterialIcons name={isLiked ? 'favorite' : 'favorite-border'} size={24}
                    color={isLiked ? Colors.primary : Colors.textMuted} />
                </Pressable>
              </View>
            </View>

            {/* Waveform Progress */}
            <View style={styles.progressSection}>
              <Pressable
                style={styles.progressTrack}
                onPress={e => {
                  const { locationX } = e.nativeEvent;
                  seekTo(Math.max(0, Math.min(1, locationX / trackWidth)));
                }}
              >
                <View style={styles.progressBg} />
                <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%` }]} />
                <View style={[styles.progressThumb, { left: `${Math.min(progress * 100, 100)}%` }]} />
              </Pressable>
              <View style={styles.timeRow}>
                <Text style={styles.timeText}>{formatDuration(currentTime)}</Text>
                <Text style={styles.timeText}>{formatDuration(duration)}</Text>
              </View>
            </View>

            {/* Main Controls */}
            <View style={styles.mainControls}>
              <Pressable onPress={toggleShuffle} hitSlop={10}
                style={({ pressed }) => [styles.controlSide, pressed && { opacity: 0.6 }]}>
                <MaterialIcons name="shuffle" size={22} color={shuffle ? Colors.primary : Colors.textMuted} />
                {shuffle && <View style={styles.activeDot} />}
              </Pressable>
              <Pressable onPress={prevSong} hitSlop={8}
                style={({ pressed }) => [styles.controlArrow, pressed && { opacity: 0.6 }]}>
                <MaterialIcons name="skip-previous" size={38} color={Colors.textPrimary} />
              </Pressable>
              <Pressable onPress={pauseResume}
                style={({ pressed }) => [styles.playBtn, pressed && { transform: [{ scale: 0.94 }] }]}>
                <MaterialIcons name={isPlaying ? 'pause' : 'play-arrow'} size={38} color={Colors.textOnPrimary} />
              </Pressable>
              <Pressable onPress={nextSong} hitSlop={8}
                style={({ pressed }) => [styles.controlArrow, pressed && { opacity: 0.6 }]}>
                <MaterialIcons name="skip-next" size={38} color={Colors.textPrimary} />
              </Pressable>
              <Pressable onPress={toggleRepeat} hitSlop={10}
                style={({ pressed }) => [styles.controlSide, pressed && { opacity: 0.6 }]}>
                <MaterialIcons name={repeatIcon} size={22} color={repeat !== 'none' ? Colors.primary : Colors.textMuted} />
                {repeat !== 'none' && <View style={styles.activeDot} />}
              </Pressable>
            </View>

            {/* Secondary Controls */}
            <View style={styles.secondaryControls}>
              <Pressable
                onPress={() => setShowSpeedPicker(true)}
                style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.7 }]}
              >
                <MaterialIcons name="speed" size={18} color={Colors.textMuted} />
                <Text style={styles.secondaryBtnText}>{playbackSpeed}x</Text>
              </Pressable>
              <Pressable
                onPress={() => setShowSleepTimer(true)}
                style={({ pressed }) => [styles.secondaryBtn, sleepTimer ? styles.secondaryBtnActive : null, pressed && { opacity: 0.7 }]}
              >
                <MaterialIcons name="bedtime" size={18} color={sleepTimer ? Colors.primary : Colors.textMuted} />
                <Text style={[styles.secondaryBtnText, sleepTimer ? { color: Colors.primary } : null]}>
                  {sleepTimer ? `${sleepTimer}m` : 'Sleep'}
                </Text>
              </Pressable>
              <Pressable style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.7 }]}>
                <MaterialIcons name="share" size={18} color={Colors.textMuted} />
                <Text style={styles.secondaryBtnText}>Share</Text>
              </Pressable>
              <Pressable style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.7 }]}>
                <MaterialIcons name="download" size={18} color={Colors.textMuted} />
                <Text style={styles.secondaryBtnText}>Save</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* ===== LYRICS TAB ===== */}
        {activeTab === 'lyrics' && (
          <ScrollView style={styles.lyricsScroll} contentContainerStyle={styles.lyricsContent} showsVerticalScrollIndicator={false}>
            <View style={styles.lyricsHeader}>
              <Text style={styles.lyricsTitle}>{currentSong.title}</Text>
              <Text style={styles.lyricsArtist}>{currentSong.artist}</Text>
            </View>
            {lyrics ? lyrics.map((line, i) => (
              <Text key={i} style={[styles.lyricLine, line === '' && styles.lyricGap]}>{line}</Text>
            )) : (
              <View style={styles.noLyrics}>
                <MaterialIcons name="lyrics" size={52} color={Colors.textMuted} />
                <Text style={styles.noLyricsTitle}>No lyrics available</Text>
                <Text style={styles.noLyricsSubtitle}>Lyrics for this track are not yet added</Text>
              </View>
            )}
          </ScrollView>
        )}

        {/* ===== QUEUE TAB ===== */}
        {activeTab === 'queue' && (
          <ScrollView style={styles.queueScroll} showsVerticalScrollIndicator={false}>
            <Text style={styles.queueHeader}>Queue · {queue.length} songs</Text>
            {queue.map((song, index) => (
              <Pressable
                key={`${song.id}_${index}`}
                style={({ pressed }) => [
                  styles.queueItem,
                  index === queueIndex && styles.queueItemActive,
                  pressed && styles.queueItemPressed,
                ]}
                onPress={() => playSong(song, queue)}
              >
                <Text style={[styles.queueNum, index === queueIndex && { color: Colors.primary }]}>
                  {index === queueIndex ? '▶' : (index + 1).toString()}
                </Text>
                <Image source={{ uri: song.artwork }} style={styles.queueArt} contentFit="cover" />
                <View style={styles.queueInfo}>
                  <Text style={[styles.queueTitle, index === queueIndex && { color: Colors.primary }]} numberOfLines={1}>{song.title}</Text>
                  <Text style={styles.queueArtistText} numberOfLines={1}>{song.artist}</Text>
                </View>
                <Text style={styles.queueDuration}>{formatDuration(song.duration)}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Speed Picker Modal */}
        {showSpeedPicker && (
          <View style={styles.pickerOverlay}>
            <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowSpeedPicker(false)} />
            <View style={styles.pickerSheet}>
              <Text style={styles.pickerTitle}>Playback Speed</Text>
              <View style={styles.speedGrid}>
                {PLAYBACK_SPEEDS.map(speed => (
                  <Pressable
                    key={speed}
                    onPress={() => { setPlaybackSpeed(speed); setShowSpeedPicker(false); }}
                    style={[styles.speedChip, playbackSpeed === speed && styles.speedChipActive]}
                  >
                    <Text style={[styles.speedChipText, playbackSpeed === speed && styles.speedChipTextActive]}>
                      {speed}x
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Sleep Timer Modal */}
        {showSleepTimer && (
          <View style={styles.pickerOverlay}>
            <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowSleepTimer(false)} />
            <View style={styles.pickerSheet}>
              <Text style={styles.pickerTitle}>Sleep Timer</Text>
              <View style={styles.speedGrid}>
                {SLEEP_OPTIONS.map(min => (
                  <Pressable
                    key={min}
                    onPress={() => { setSleepTimer(min); setShowSleepTimer(false); }}
                    style={[styles.speedChip, sleepTimer === min && styles.speedChipActive]}
                  >
                    <Text style={[styles.speedChipText, sleepTimer === min && styles.speedChipTextActive]}>{min}m</Text>
                  </Pressable>
                ))}
                <Pressable
                  onPress={() => { setSleepTimer(null); setShowSleepTimer(false); }}
                  style={[styles.speedChip, !sleepTimer && styles.speedChipActive]}
                >
                  <Text style={[styles.speedChipText, !sleepTimer && styles.speedChipTextActive]}>Off</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.playerBg },
  bgGlow: {
    backgroundColor: 'transparent',
    top: '30%',
    left: '20%',
    right: '20%',
    height: 300,
    borderRadius: 150,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', gap: 2 },
  headerLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    letterSpacing: 2,
  },
  headerAlbum: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  tabPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceHighlight,
  },
  tabPillActive: { backgroundColor: Colors.primaryGlow, borderWidth: 1, borderColor: Colors.primaryDim },
  tabPillText: { color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  tabPillTextActive: { color: Colors.primary, fontWeight: FontWeight.semibold },

  // PLAYER
  playerContent: { flex: 1, paddingHorizontal: Spacing.lg, justifyContent: 'space-evenly' },
  vinylWrapper: { alignItems: 'center', position: 'relative' },
  vinylShadow: { ...Shadows.golden },
  vinylContainer: {
    width: width - Spacing.lg * 4,
    height: width - Spacing.lg * 4,
    borderRadius: (width - Spacing.lg * 4) / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111',
  },
  vinylArt: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    opacity: 0.7,
  },
  vinylCenter: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.playerBg,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  vinylDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  vinylGroove: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.08)',
  },
  playingBadge: {
    position: 'absolute',
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  playingBadgeText: { color: Colors.textOnPrimary, fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  songInfoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  songTexts: { flex: 1, gap: 4 },
  songTitle: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  songArtist: { color: Colors.textSecondary, fontSize: FontSize.lg },
  songActions: { flexDirection: 'row', gap: Spacing.xs },
  actionBtn: { padding: Spacing.xs, minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center' },

  progressSection: { gap: Spacing.xs },
  progressTrack: {
    height: 20,
    justifyContent: 'center',
    position: 'relative',
  },
  progressBg: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: Colors.waveformInactive,
    borderRadius: 2,
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    height: 3,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  progressThumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    marginLeft: -8,
    top: 2,
    ...Shadows.goldenSm,
  },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { color: Colors.textMuted, fontSize: FontSize.xs },

  mainControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controlSide: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDot: {
    position: 'absolute',
    bottom: 6,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  controlArrow: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.golden,
  },
  secondaryControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.sm,
  },
  secondaryBtn: {
    alignItems: 'center',
    gap: 4,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  secondaryBtnActive: { backgroundColor: Colors.primaryUltraSoft },
  secondaryBtnText: { color: Colors.textMuted, fontSize: FontSize.xs },

  // LYRICS
  lyricsScroll: { flex: 1 },
  lyricsContent: { padding: Spacing.xl, gap: Spacing.sm, paddingBottom: 60 },
  lyricsHeader: { alignItems: 'center', marginBottom: Spacing.lg, gap: 4 },
  lyricsTitle: { color: Colors.primary, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  lyricsArtist: { color: Colors.textSecondary, fontSize: FontSize.md },
  lyricLine: {
    color: Colors.textSecondary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.medium,
    lineHeight: FontSize.lg * 1.9,
    textAlign: 'center',
  },
  lyricGap: { height: Spacing.md },
  noLyrics: { alignItems: 'center', paddingTop: 80, gap: Spacing.sm },
  noLyricsTitle: { color: Colors.textSecondary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  noLyricsSubtitle: { color: Colors.textMuted, fontSize: FontSize.sm, textAlign: 'center' },

  // QUEUE
  queueScroll: { flex: 1 },
  queueHeader: {
    color: Colors.textMuted, fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold, letterSpacing: 1.5,
    textTransform: 'uppercase',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  queueItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm,
  },
  queueItemActive: { backgroundColor: Colors.primaryUltraSoft },
  queueItemPressed: { backgroundColor: Colors.surfaceHighlight },
  queueNum: { width: 24, color: Colors.textMuted, fontSize: FontSize.xs, textAlign: 'center' },
  queueArt: { width: 46, height: 46, borderRadius: BorderRadius.xs },
  queueInfo: { flex: 1, gap: 2 },
  queueTitle: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  queueArtistText: { color: Colors.textSecondary, fontSize: FontSize.xs },
  queueDuration: { color: Colors.textMuted, fontSize: FontSize.xs },

  // OVERLAYS
  pickerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  pickerSheet: {
    backgroundColor: Colors.surfaceElevated,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  pickerTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },
  speedGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'center' },
  speedChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceHighlight,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  speedChipActive: { backgroundColor: Colors.primaryGlow, borderColor: Colors.primary },
  speedChipText: { color: Colors.textSecondary, fontSize: FontSize.md, fontWeight: FontWeight.medium },
  speedChipTextActive: { color: Colors.primary, fontWeight: FontWeight.bold },
});
