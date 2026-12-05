// Mr.Charan — VibeRx
import React, { useState, memo } from 'react';
import {
  View, Pressable, StyleSheet, Modal,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import { useLibrary } from '@/hooks/useLibrary';
import { Song } from '@/types/music';
import * as DocumentPicker from 'expo-document-picker';
import { Text } from '@/components/ui/AppText';
import { TextInput } from '@/components/ui/AppTextInput';

interface AddSongModalProps {
  visible: boolean;
  onClose: () => void;
}

type AddMode = 'url' | 'platforms' | 'file';

const PLATFORM_LIST = [
  { id: 'spotify', name: 'Spotify', color: '#1DB954', icon: 'music-note' },
  { id: 'apple', name: 'Apple Music', color: '#FC3C44', icon: 'music-note' },
  { id: 'youtube', name: 'YouTube Music', color: '#FF0000', icon: 'play-circle' },
  { id: 'soundcloud', name: 'SoundCloud', color: '#FF5500', icon: 'cloud' },
  { id: 'tidal', name: 'Tidal', color: '#00FFFF', icon: 'waves' },
  { id: 'deezer', name: 'Deezer', color: '#EF5466', icon: 'library-music' },
  { id: 'amazon', name: 'Amazon Music', color: '#FF9900', icon: 'store' },
  { id: 'jiosaavn', name: 'JioSaavn', color: '#2BC5B4', icon: 'music-note' },
  { id: 'gaana', name: 'Gaana', color: '#E72B2B', icon: 'music-note' },
  { id: 'wynk', name: 'Wynk Music', color: '#8B2FC9', icon: 'music-note' },
  { id: 'hungama', name: 'Hungama', color: '#FF6700', icon: 'music-note' },
];

export const AddSongModal = memo(function AddSongModal({ visible, onClose }: AddSongModalProps) {
  const insets = useSafeAreaInsets();
  const { addSong } = useLibrary();
  const [mode, setMode] = useState<AddMode>('url');
  const [url, setUrl] = useState('');

  const handleAddURL = () => {
    if (!url.trim()) return;
    const newSong: Song = {
      id: `url_${Date.now()}`,
      title: url.includes('youtube') ? 'YouTube Track' : url.includes('spotify') ? 'Spotify Track' : 'Imported Track',
      artist: 'Unknown Artist',
      album: 'Imported',
      duration: 200,
      artwork: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop',
      url: url.trim(),
      downloaded: false,
      quality: 'original',
      liked: false,
      plays: 0,
    };
    addSong(newSong);
    setUrl('');
    onClose();
  };

  const handlePickMedia = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'audio/*',
        'video/*',
        'application/octet-stream',
      ],
      copyToCacheDirectory: true,
      multiple: true,
    });

    if (result.canceled) return;

    for (const asset of result.assets) {
      const mime = asset.mimeType || '';
      const name = asset.name || 'Local Media';
      const isVideo = mime.startsWith('video/') || /\.(mp4|m4v|mov|mkv|avi|webm|wmv|flv|mpeg|mpg|3gp)$/i.test(name);
      const title = name.replace(/\.[^/.]+$/, '');

      addSong({
        id: `local_${asset.uri}_${Date.now()}`,
        title,
        artist: isVideo ? 'Local Video' : 'Local Audio',
        album: 'Device Library',
        duration: 0,
        artwork: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&q=80',
        url: asset.uri,
        downloaded: true,
        mediaType: isVideo ? 'video' : 'audio',
        quality: 'original',
        liked: false,
        plays: 0,
        source: 'local',
      });
    }

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.wrap} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.headerTitle}>Add Music</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialIcons name="close" size={22} color={Colors.textMuted} />
            </Pressable>
          </View>

          {/* Mode Selector */}
          <View style={styles.modeRow}>
            {([
              { id: 'url', label: 'URL', icon: 'link' },
              { id: 'platforms', label: 'Platforms', icon: 'apps' },
              { id: 'file', label: 'Device', icon: 'folder' },
            ] as const).map(m => (
              <Pressable
                key={m.id}
                onPress={() => setMode(m.id)}
                style={[styles.modeBtn, mode === m.id && styles.modeBtnActive]}
              >
                <MaterialIcons name={m.icon as any} size={18} color={mode === m.id ? Colors.primary : Colors.textMuted} />
                <Text style={[styles.modeBtnText, mode === m.id && styles.modeBtnTextActive]}>{m.label}</Text>
              </Pressable>
            ))}
          </View>

          {mode === 'url' && (
            <View style={styles.urlSection}>
              <Text style={styles.sectionLabel}>Paste a link from any platform</Text>
              <View style={styles.urlInput}>
                <MaterialIcons name="link" size={18} color={Colors.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="https://..."
                  placeholderTextColor={Colors.textMuted}
                  value={url}
                  onChangeText={setUrl}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
                {url.length > 0 && (
                  <Pressable onPress={() => setUrl('')} hitSlop={8}>
                    <MaterialIcons name="close" size={16} color={Colors.textMuted} />
                  </Pressable>
                )}
              </View>
              <Pressable
                style={[styles.addBtn, !url.trim() && styles.addBtnDisabled]}
                onPress={handleAddURL}
                disabled={!url.trim()}
              >
                <MaterialIcons name="add" size={20} color={Colors.textOnPrimary} />
                <Text style={styles.addBtnText}>Import Track</Text>
              </Pressable>
            </View>
          )}

          {mode === 'platforms' && (
            <ScrollView style={styles.platformsScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>Connect your music services</Text>
              {PLATFORM_LIST.map(platform => (
                <Pressable
                  key={platform.id}
                  style={({ pressed }) => [styles.platformItem, pressed && styles.platformItemPressed]}
                >
                  <View style={[styles.platformIcon, { backgroundColor: platform.color + '22' }]}>
                    <MaterialIcons name={platform.icon as any} size={22} color={platform.color} />
                  </View>
                  <Text style={styles.platformName}>{platform.name}</Text>
                  <View style={styles.connectBtn}>
                    <Text style={styles.connectBtnText}>Connect</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          )}

          {mode === 'file' && (
            <View style={styles.fileSection}>
              <Text style={styles.sectionLabel}>Import from your device</Text>
              <Pressable style={styles.filePicker} onPress={handlePickMedia}>
                <MaterialIcons name="folder-open" size={40} color={Colors.primary} />
                <Text style={styles.filePickerText}>Browse Files</Text>
                <Text style={styles.filePickerSub}>MP3 · FLAC · AAC · WAV · ALAC · MP4 · MKV · MOV · WebM</Text>
              </Pressable>
              <Pressable style={styles.nasBtn}>
                <MaterialIcons name="dns" size={20} color={Colors.textSecondary} />
                <Text style={styles.nasBtnText}>Connect NAS Server</Text>
                <MaterialIcons name="chevron-right" size={18} color={Colors.textMuted} />
              </Pressable>
              <Pressable style={styles.nasBtn}>
                <MaterialIcons name="cloud" size={20} color={Colors.textSecondary} />
                <Text style={styles.nasBtnText}>Import from Cloud Storage</Text>
                <MaterialIcons name="chevron-right" size={18} color={Colors.textMuted} />
              </Pressable>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: Colors.overlay },
  sheet: {
    backgroundColor: Colors.surfaceElevated,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '85%',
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  modeRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surfaceHighlight,
    borderRadius: BorderRadius.md,
    padding: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  modeBtnActive: { backgroundColor: Colors.surface },
  modeBtnText: { color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  modeBtnTextActive: { color: Colors.primary, fontWeight: FontWeight.semibold },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  urlSection: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  urlInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 52,
  },
  input: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm + 4,
    marginTop: Spacing.xs,
  },
  addBtnDisabled: { opacity: 0.4 },
  addBtnText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  platformsScroll: { maxHeight: 380, paddingHorizontal: Spacing.sm },
  platformItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
    minHeight: 56,
  },
  platformItemPressed: { backgroundColor: Colors.surfaceHighlight },
  platformIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  platformName: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium },
  connectBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  connectBtnText: { color: Colors.primary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  fileSection: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  filePicker: {
    backgroundColor: Colors.primaryUltraSoft,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.primaryDim,
    borderStyle: 'dashed',
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
    marginVertical: Spacing.sm,
  },
  filePickerText: { color: Colors.primary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  filePickerSub: { color: Colors.textMuted, fontSize: FontSize.xs },
  nasBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  nasBtnText: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md },
});
