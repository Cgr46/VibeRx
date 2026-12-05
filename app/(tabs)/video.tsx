import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontFamily, FontSize, Spacing, BorderRadius } from '@/constants/theme';
import { Text } from '@/components/ui/AppText';

type VideoAlbum = {
  id: string;
  title: string;
  assetCount: number;
  mediaAlbum?: MediaLibrary.Album;
};
type VideoAsset = MediaLibrary.Asset;

export default function VideoScreen() {
  const insets = useSafeAreaInsets();
  const [albums, setAlbums] = useState<VideoAlbum[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<VideoAlbum | null>(null);
  const [videos, setVideos] = useState<VideoAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [mediaUnavailable, setMediaUnavailable] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadAlbums = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      if (Platform.OS === 'web' || !(await MediaLibrary.isAvailableAsync())) {
        setMediaUnavailable(true);
        setAlbums([]);
        return;
      }

      setMediaUnavailable(false);
      const permission = await MediaLibrary.requestPermissionsAsync(false, ['video']);
      if (!permission.granted) {
        setPermissionDenied(true);
        setAlbums([]);
        return;
      }

      setPermissionDenied(false);
      const deviceAlbums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: false });
      const videoAlbums: VideoAlbum[] = [];
      for (const album of deviceAlbums) {
        const result = await MediaLibrary.getAssetsAsync({
          album,
          mediaType: MediaLibrary.MediaType.video,
          first: 1,
        });
        if (result.totalCount > 0) {
          videoAlbums.push({
            id: album.id,
            title: album.title,
            assetCount: result.totalCount,
            mediaAlbum: album,
          });
        }
      }
      const allVideos = await MediaLibrary.getAssetsAsync({
        mediaType: MediaLibrary.MediaType.video,
        first: 1,
      });
      if (allVideos.totalCount > 0) {
        videoAlbums.unshift({ id: 'all-videos', title: 'All Videos', assetCount: allVideos.totalCount });
      }
      setAlbums(videoAlbums);
    } catch (error) {
      console.error('Unable to load device video folders:', error);
      setLoadError('Could not load videos. Check media access and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const openAlbum = useCallback(async (album: VideoAlbum) => {
    setSelectedAlbum(album);
    setLoading(true);
    setLoadError(null);
    try {
      const result = await MediaLibrary.getAssetsAsync({
        ...(album.mediaAlbum ? { album: album.mediaAlbum } : {}),
        mediaType: MediaLibrary.MediaType.video,
        first: 1000,
        sortBy: MediaLibrary.SortBy.creationTime,
      });
      setVideos(result.assets);
    } catch (error) {
      console.error('Unable to load videos from folder:', error);
      setLoadError('Could not open this folder. Try refreshing your videos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAlbums();
  }, [loadAlbums]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        {selectedAlbum ? (
          <Pressable onPress={() => setSelectedAlbum(null)} style={styles.backButton} accessibilityLabel="Back to video albums">
            <MaterialIcons name="arrow-back" size={22} color={Colors.textPrimary} />
          </Pressable>
        ) : null}
        <View style={styles.headerText}>
          <Text style={styles.title}>{selectedAlbum?.title ?? 'Video'}</Text>
          <Text style={styles.subtitle}>
            {selectedAlbum ? `${videos.length} videos` : 'Videos on your device'}
          </Text>
        </View>
        <Pressable onPress={loadAlbums} style={styles.refreshButton} accessibilityLabel="Refresh videos">
          <MaterialIcons name="refresh" size={22} color={Colors.primary} />
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={Colors.primary} />
      ) : loadError ? (
        <EmptyState title="Unable to load videos" message={loadError} />
      ) : mediaUnavailable ? (
        <EmptyState title="Open on your Android device" message="Device video folders are available in the Android app." />
      ) : permissionDenied ? (
        <EmptyState title="Media access needed" message="Allow access to your device videos to browse albums." />
      ) : selectedAlbum ? (
        <FlatList
          data={videos}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.videoRow}>
              <View style={styles.videoIcon}>
                <MaterialIcons name="movie" size={22} color={Colors.primary} />
              </View>
              <View style={styles.videoInfo}>
                <Text style={styles.filename} numberOfLines={2}>{item.filename}</Text>
                <Text style={styles.videoMeta}>
                  {formatDuration(item.duration)}{item.width && item.height ? ` · ${item.width} × ${item.height}` : ''}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={<EmptyState title="No videos in this album" message="Try another folder or refresh your library." />}
        />
      ) : (
        <FlatList
          data={albums}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable onPress={() => void openAlbum(item)} style={({ pressed }) => [styles.albumRow, pressed && styles.pressed]}>
              <View style={styles.albumIcon}>
                <MaterialIcons name={item.id === 'all-videos' ? 'video-library' : 'folder'} size={24} color={Colors.primary} />
              </View>
              <View style={styles.albumInfo}>
                <Text style={styles.albumTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.albumCount}>{item.assetCount} {item.assetCount === 1 ? 'video' : 'videos'}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={Colors.textMuted} />
            </Pressable>
          )}
          ListEmptyComponent={<EmptyState title="No videos found" message="Videos saved on your device will appear here." />}
        />
      )}
    </View>
  );
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.empty}>
      <MaterialIcons name="video-library" size={44} color={Colors.textMuted} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
    </View>
  );
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, gap: Spacing.sm },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  title: { color: Colors.textPrimary, fontFamily: FontFamily.bold, fontSize: FontSize.display },
  subtitle: { color: Colors.textSecondary, fontFamily: FontFamily.regular, fontSize: FontSize.sm, marginTop: 2 },
  refreshButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  loader: { marginTop: 48 },
  list: { paddingBottom: Spacing.xl },
  albumRow: { flexDirection: 'row', alignItems: 'center', minHeight: 76, paddingHorizontal: Spacing.md, gap: Spacing.md },
  pressed: { opacity: 0.72 },
  albumIcon: { width: 52, height: 52, borderRadius: BorderRadius.md, backgroundColor: Colors.primaryUltraSoft, alignItems: 'center', justifyContent: 'center' },
  albumInfo: { flex: 1, gap: 4 },
  albumTitle: { color: Colors.textPrimary, fontFamily: FontFamily.semibold, fontSize: FontSize.md },
  albumCount: { color: Colors.textSecondary, fontFamily: FontFamily.regular, fontSize: FontSize.sm },
  videoRow: { flexDirection: 'row', alignItems: 'center', minHeight: 68, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  videoIcon: { width: 44, height: 44, borderRadius: BorderRadius.sm, backgroundColor: Colors.surfaceHighlight, alignItems: 'center', justifyContent: 'center' },
  videoInfo: { flex: 1, gap: 4 },
  filename: { color: Colors.textPrimary, fontFamily: FontFamily.medium, fontSize: FontSize.md },
  videoMeta: { color: Colors.textSecondary, fontFamily: FontFamily.regular, fontSize: FontSize.xs },
  empty: { alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: 72, gap: Spacing.sm },
  emptyTitle: { color: Colors.textPrimary, fontFamily: FontFamily.semibold, fontSize: FontSize.lg, textAlign: 'center' },
  emptyMessage: { color: Colors.textSecondary, fontFamily: FontFamily.regular, fontSize: FontSize.sm, lineHeight: 20, textAlign: 'center' },
});
