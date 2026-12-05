// Mr.Charan — VibeRx
import React, { memo } from 'react';
import { View, Pressable, StyleSheet, Animated } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { usePlayer } from '@/hooks/usePlayer';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, FontFamily } from '@/constants/theme';

export const MiniPlayer = memo(function MiniPlayer() {
  const { currentSong, isPlaying, progress, pauseResume, nextSong, setShowFullPlayer } = usePlayer();

  if (!currentSong) return null;

  return (
    <Pressable style={styles.container} onPress={() => setShowFullPlayer(true)}>
      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%` }]} />
      </View>
      <View style={styles.inner}>
        <View style={styles.artworkWrapper}>
          <Image
            source={{ uri: currentSong.artwork }}
            style={styles.artwork}
            contentFit="cover"
            transition={200}
          />
        </View>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{currentSong.title}</Text>
          <Text style={styles.artist} numberOfLines={1}>{currentSong.artist}</Text>
        </View>
        <View style={styles.controls}>
          <Pressable
            onPress={pauseResume}
            hitSlop={10}
            style={({ pressed }) => [styles.controlBtn, pressed && { opacity: 0.6 }]}
          >
            <MaterialIcons
              name={isPlaying ? 'pause' : 'play-arrow'}
              size={30}
              color={Colors.primary}
            />
          </Pressable>
          <Pressable
            onPress={nextSong}
            hitSlop={10}
            style={({ pressed }) => [styles.controlBtn, pressed && { opacity: 0.6 }]}
          >
            <MaterialIcons name="skip-next" size={26} color={Colors.textSecondary} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surfaceElevated,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.sm,
    marginBottom: Spacing.xs,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  progressBar: {
    height: 2,
    backgroundColor: Colors.waveformInactive,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  artworkWrapper: {
    borderRadius: BorderRadius.xs,
    overflow: 'hidden',
  },
  artwork: {
    width: 46,
    height: 46,
    borderRadius: BorderRadius.xs,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    fontFamily: FontFamily.semibold,
  },
  artist: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  controlBtn: {
    padding: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 36,
    minHeight: 36,
  },
});
