import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, FontFamily } from '@/constants/theme';

export default function LogoPreviewScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.lg }]}>
      <Text style={styles.title}>VibeRx™ Logo Preview</Text>
      <Text style={styles.subtitle}>Gold pulse mark · AMOLED glass · Wordmark</Text>

      <View style={styles.heroCard}>
        <Image source={require('@/assets/images/VibeRx Logo.png')} style={styles.heroLogo} contentFit="contain" />
      </View>

      <Text style={styles.section}>Responsive sizes</Text>
      <View style={styles.row}>
        <View style={styles.previewBox}><Image source={require('@/assets/images/VibeRx Logo.png')} style={styles.size180} contentFit="contain" /></View>
        <View style={styles.previewBox}><Image source={require('@/assets/images/VibeRx Logo.png')} style={styles.size96} contentFit="contain" /></View>
        <View style={styles.previewBox}><Image source={require('@/assets/images/VibeRx Logo.png')} style={styles.size48} contentFit="contain" /></View>
      </View>

      <Text style={styles.section}>Lockscreen / Island preview</Text>
      <View style={styles.lockscreen}>
        <View style={styles.dynamicIsland}><View style={styles.islandDot} /><Text style={styles.islandText}>VibeRx™</Text></View>
        <View style={styles.glassPlayer}>
          <Image source={require('@/assets/images/VibeRx Logo.png')} style={styles.miniArt} contentFit="cover" />
          <View style={styles.trackInfo}><Text style={styles.trackTitle}>Now Playing</Text><Text style={styles.trackArtist}>Local Media · VibeRx™</Text></View>
          <Text style={styles.playIcon}>Ⅱ</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#050505' },
  content: { paddingHorizontal: Spacing.md, paddingBottom: 48 },
  title: { color: Colors.textPrimary, fontSize: 30, fontWeight: '900', fontFamily: FontFamily.black },
  subtitle: { color: Colors.textMuted, fontFamily: FontFamily.regular, marginTop: 6, marginBottom: 20 },
  heroCard: { height: 360, borderRadius: 32, backgroundColor: '#0D0D0D', borderWidth: 1, borderColor: 'rgba(212,175,55,0.22)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  heroLogo: { width: 300, height: 300 },
  section: { color: Colors.primaryLight, fontSize: 14, fontWeight: '700', fontFamily: FontFamily.bold, marginTop: 28, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  previewBox: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: '#111', borderWidth: 1, borderColor: '#222' },
  size180: { width: 180, height: 180 },
  size96: { width: 84, height: 84 },
  size48: { width: 44, height: 44 },
  lockscreen: { height: 270, borderRadius: 30, backgroundColor: '#151515', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', overflow: 'hidden', alignItems: 'center', paddingTop: 12 },
  dynamicIsland: { width: 150, height: 38, borderRadius: 20, backgroundColor: '#050505', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  islandDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  islandText: { color: '#FFF', fontSize: 11, fontWeight: '700', fontFamily: FontFamily.bold },
  glassPlayer: { position: 'absolute', left: 18, right: 18, bottom: 24, height: 74, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.10)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', flexDirection: 'row', alignItems: 'center', padding: 8 },
  miniArt: { width: 58, height: 58, borderRadius: 16 }, trackInfo: { flex: 1, marginLeft: 10 }, trackTitle: { color: '#FFF', fontSize: 13, fontWeight: '700', fontFamily: FontFamily.bold }, trackArtist: { color: '#AAA', fontSize: 11, fontFamily: FontFamily.regular, marginTop: 3 }, playIcon: { color: '#FFF', fontSize: 18, paddingHorizontal: 12 },
});
