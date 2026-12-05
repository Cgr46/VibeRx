// Mr.Charan — VibeRx
import React, { memo, useState } from 'react';
import { View, Pressable, StyleSheet, Modal, ScrollView } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { TextInput } from '@/components/ui/AppTextInput';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Song } from '@/types/music';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import { usePlayer } from '@/hooks/usePlayer';
import { useLibrary } from '@/hooks/useLibrary';
import { QUALITY_OPTIONS } from '@/constants/config';
import { formatDuration } from '@/services/musicService';

interface SongOptionsModalProps {
  song: Song | null;
  visible: boolean;
  onClose: () => void;
}

export const SongOptionsModal = memo(function SongOptionsModal({ song, visible, onClose }: SongOptionsModalProps) {
  const insets = useSafeAreaInsets();
  const { addToQueue } = usePlayer();
  const { toggleLike, downloadSong, playlists, addToPlaylist, createPlaylist } = useLibrary();
  const [showNewPlaylist, setShowNewPlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  if (!song) return null;

  const handleDownload = (quality: Song['quality']) => { downloadSong(song, quality); onClose(); };
  const handleAddToQueue = () => { addToQueue(song); onClose(); };
  const handleLike = () => { toggleLike(song.id); onClose(); };
  const handleCreateAndAdd = () => {
    if (!newPlaylistName.trim()) return;
    createPlaylist(newPlaylistName.trim());
    setNewPlaylistName('');
    setShowNewPlaylist(false);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.md }]}>
        {/* Handle */}
        <View style={styles.handle} />

        {/* Song Preview */}
        <View style={styles.preview}>
          <Image source={{ uri: song.artwork }} style={styles.previewArt} contentFit="cover" />
          <View style={styles.previewTexts}>
            <Text style={styles.previewTitle} numberOfLines={1}>{song.title}</Text>
            <Text style={styles.previewMeta}>{song.artist} · {formatDuration(song.duration)}</Text>
          </View>
          <Pressable onPress={handleLike} hitSlop={8}>
            <MaterialIcons name={song.liked ? 'favorite' : 'favorite-border'} size={22} color={song.liked ? Colors.primary : Colors.textMuted} />
          </Pressable>
        </View>
        <View style={styles.divider} />

        <ScrollView showsVerticalScrollIndicator={false}>
          <MenuItem icon="queue-music" label="Add to Queue" onPress={handleAddToQueue} />
          <MenuItem icon="share" label="Share Song" onPress={onClose} />
          <MenuItem icon="info-outline" label="Song Info" subtitle={`${song.album} · ${song.year || ''}`} onPress={onClose} />

          <SectionLabel title="Download Quality" />
          {QUALITY_OPTIONS.map(opt => (
            <MenuItem
              key={opt.id}
              icon={song.downloaded && song.quality === opt.id ? 'download-done' : 'download'}
              label={opt.label}
              subtitle={opt.description}
              onPress={() => handleDownload(opt.id as Song['quality'])}
              accent={opt.id === 'original'}
              active={song.downloaded && song.quality === opt.id}
            />
          ))}

          <SectionLabel title="Add to Playlist" />
          <MenuItem icon="add-circle-outline" label="New Playlist" onPress={() => setShowNewPlaylist(true)} accent />
          {playlists.map(pl => (
            <MenuItem
              key={pl.id}
              icon={pl.isAI ? 'auto-awesome' : 'playlist-add'}
              label={pl.name}
              subtitle={`${pl.songs.length} songs`}
              onPress={() => { addToPlaylist(pl.id, song); onClose(); }}
            />
          ))}
        </ScrollView>

        {showNewPlaylist && (
          <View style={styles.newPlaylistRow}>
            <TextInput
              style={styles.newPlaylistInput}
              placeholder="Playlist name..."
              placeholderTextColor={Colors.textMuted}
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleCreateAndAdd}
            />
            <Pressable onPress={handleCreateAndAdd} style={styles.newPlaylistBtn}>
              <Text style={styles.newPlaylistBtnText}>Create</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
});

function SectionLabel({ title }: { title: string }) {
  return (
    <View style={sectionStyles.container}>
      <Text style={sectionStyles.text}>{title}</Text>
    </View>
  );
}

function MenuItem({ icon, label, subtitle, onPress, accent, active }: {
  icon: string; label: string; subtitle?: string;
  onPress: () => void; accent?: boolean; active?: boolean;
}) {
  return (
    <Pressable style={({ pressed }) => [menuStyles.item, pressed && menuStyles.pressed]} onPress={onPress}>
      <View style={[menuStyles.iconWrap, (accent || active) && menuStyles.iconWrapAccent]}>
        <MaterialIcons name={icon as any} size={20} color={accent || active ? Colors.primary : Colors.textSecondary} />
      </View>
      <View style={menuStyles.texts}>
        <Text style={[menuStyles.label, (accent || active) && { color: Colors.primary }]}>{label}</Text>
        {subtitle && <Text style={menuStyles.sub}>{subtitle}</Text>}
      </View>
      {active && <MaterialIcons name="check-circle" size={18} color={Colors.primary} />}
    </Pressable>
  );
}

const sectionStyles = StyleSheet.create({
  container: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.xs },
  text: { color: Colors.textMuted, fontSize: FontSize.xs, fontWeight: FontWeight.semibold, textTransform: 'uppercase', letterSpacing: 1.2 },
});

const menuStyles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2, gap: Spacing.md, minHeight: 52 },
  pressed: { backgroundColor: Colors.surfaceHighlight },
  iconWrap: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.surfaceHighlight, alignItems: 'center', justifyContent: 'center' },
  iconWrapAccent: { backgroundColor: Colors.primaryUltraSoft },
  texts: { flex: 1, gap: 2 },
  label: { color: Colors.textPrimary, fontSize: FontSize.md },
  sub: { color: Colors.textMuted, fontSize: FontSize.xs },
});

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: Colors.overlay },
  sheet: {
    backgroundColor: Colors.surfaceElevated,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '82%',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.sm,
  },
  preview: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.md, gap: Spacing.sm,
  },
  previewArt: { width: 54, height: 54, borderRadius: BorderRadius.sm },
  previewTexts: { flex: 1, gap: 3 },
  previewTitle: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  previewMeta: { color: Colors.textMuted, fontSize: FontSize.sm },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: Spacing.md },
  newPlaylistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: Spacing.md,
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  newPlaylistInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    paddingVertical: 4,
  },
  newPlaylistBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  newPlaylistBtnText: { color: Colors.textOnPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
});
