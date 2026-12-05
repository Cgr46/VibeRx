// Mr.Charan — VibeRx
import React, { memo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { Song } from '@/types/music';
import { Colors, Spacing, FontSize, FontWeight, FontFamily, BorderRadius } from '@/constants/theme';
import { formatDuration, formatPlays } from '@/services/musicService';

interface SongRowProps {
  song: Song;
  onPress: () => void;
  onMorePress?: () => void;
  isPlaying?: boolean;
  showIndex?: boolean;
  index?: number;
}

export const SongRow = memo(function SongRow({ song, onPress, onMorePress, isPlaying, showIndex, index }: SongRowProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.container, isPlaying && styles.containerActive, pressed && styles.containerPressed]}
      onPress={onPress}
    >
      {showIndex && (
        <Text style={[styles.index, isPlaying && { color: Colors.primary }]}>
          {isPlaying ? '♪' : (index !== undefined ? (index + 1).toString() : '')}
        </Text>
      )}
      <View style={styles.artworkWrapper}>
        <Image source={{ uri: song.artwork }} style={styles.artwork} contentFit="cover" transition={200} />
        {isPlaying && (
          <View style={styles.playingOverlay}>
            <MaterialIcons name="graphic-eq" size={18} color={Colors.primary} />
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text style={[styles.title, isPlaying && styles.titleActive]} numberOfLines={1}>{song.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.artist} numberOfLines={1}>{song.artist}</Text>
          {song.downloaded && (
            <View style={styles.downloadedBadge}>
              <MaterialIcons name="download-done" size={10} color={Colors.primary} />
            </View>
          )}
          {song.liked && (
            <MaterialIcons name="favorite" size={11} color={Colors.primary} />
          )}
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.duration}>{formatDuration(song.duration)}</Text>
        {onMorePress && (
          <Pressable onPress={onMorePress} hitSlop={10} style={({ pressed }) => [styles.moreBtn, pressed && { opacity: 0.5 }]}>
            <MaterialIcons name="more-vert" size={18} color={Colors.textMuted} />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    minHeight: 64,
  },
  containerActive: { backgroundColor: Colors.primaryUltraSoft },
  containerPressed: { backgroundColor: Colors.surfaceHighlight },
  index: { width: 20, color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular, textAlign: 'center' },
  artworkWrapper: { position: 'relative' },
  artwork: { width: 50, height: 50, borderRadius: BorderRadius.xs },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: BorderRadius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 4 },
  title: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
  titleActive: { color: Colors.primary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  artist: { color: Colors.textSecondary, fontSize: FontSize.xs, fontFamily: FontFamily.regular, flex: 1 },
  downloadedBadge: {
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: Colors.primaryUltraSoft,
    alignItems: 'center', justifyContent: 'center',
  },
  right: { alignItems: 'flex-end', gap: 4 },
  duration: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular },
  moreBtn: { padding: 4, minWidth: 28, minHeight: 28, alignItems: 'center', justifyContent: 'center' },
});
