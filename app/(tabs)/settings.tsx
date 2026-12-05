// Mr.Charan — VibeRx settings
import React, { useState, useEffect } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Switch } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSize, FontWeight, FontFamily, BorderRadius } from '@/constants/theme';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { usePlayer } from '@/hooks/usePlayer';
import { EQ_PRESETS, EQ_BANDS, QUALITY_OPTIONS, LANGUAGES, MUSIC_PLATFORMS } from '@/constants/config';
import { useRouter } from 'expo-router';
import { THEME_PRESETS } from '@/constants/theme';
import { nativeMediaService, EqualizerBand } from '@/services/nativeMediaService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from '@/components/ui/AppText';
import { TextInput } from '@/components/ui/AppTextInput';

const PROFILE_NAME_KEY = 'viberx.profileDisplayName';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { showPlayer } = usePlayer();
  const router = useRouter();

  const [defaultQuality, setDefaultQuality] = useState<string>('original');
  const [activeEQ, setActiveEQ] = useState('Flat');
  const [crossfade, setCrossfade] = useState(false);
  const [normalizeVolume, setNormalizeVolume] = useState(true);
  const [showLyrics, setShowLyrics] = useState(true);
  const [gaplessPlayback, setGaplessPlayback] = useState(true);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [dataSaver, setDataSaver] = useState(false);
  const [aiFeatures, setAiFeatures] = useState(true);
  const [selectedLang, setSelectedLang] = useState('English');
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [outputProfile, setOutputProfile] = useState<'automatic' | 'earphones' | 'headphones' | 'soundbar' | 'speaker'>('automatic');
  const [spatialMode, setSpatialMode] = useState<'off' | 'surround' | 'dolby-atmos'>('off');
  const [magicShuffle, setMagicShuffle] = useState(false);
  const [magicMix, setMagicMix] = useState(false);
  const [hiddenFolders, setHiddenFolders] = useState<string[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<keyof typeof THEME_PRESETS>('viberx');
  const [equalizerBands, setEqualizerBands] = useState<EqualizerBand[]>([]);
  const [overlayEnabled, setOverlayEnabled] = useState(false);
  const [profileName, setProfileName] = useState('Music Lover');
  const [draftProfileName, setDraftProfileName] = useState('Music Lover');
  const [editingProfileName, setEditingProfileName] = useState(false);

  const activePreset = EQ_PRESETS.find(p => p.name === activeEQ) || EQ_PRESETS[0];

  useEffect(() => {
    loadEqualizer();
    AsyncStorage.getItem(PROFILE_NAME_KEY).then(savedName => {
      if (savedName) {
        setProfileName(savedName);
        setDraftProfileName(savedName);
      }
    }).catch(() => undefined);
  }, []);

  const saveProfileName = async () => {
    const name = draftProfileName.trim();
    if (!name) return;
    await AsyncStorage.setItem(PROFILE_NAME_KEY, name);
    setProfileName(name);
    setDraftProfileName(name);
    setEditingProfileName(false);
  };

  const loadEqualizer = async () => {
    const bands = await nativeMediaService.getEqualizerBands();
    setEqualizerBands(bands);
  };

  const toggleOverlay = async () => {
    const granted = await nativeMediaService.hasOverlayPermission();
    if (!granted) {
      nativeMediaService.requestOverlayPermission();
      return;
    }
    setOverlayEnabled(true);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.version}>VibeRx™ v1.0</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, showPlayer && { paddingBottom: 90 }]}
      >
        {/* Profile */}
        <View style={styles.profileCard}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <MaterialIcons name="person" size={30} color={Colors.primary} />
            </View>
          </View>
          <View style={styles.profileInfo}>
            {editingProfileName ? (
              <TextInput
                value={draftProfileName}
                onChangeText={setDraftProfileName}
                onSubmitEditing={() => void saveProfileName()}
                onBlur={() => {
                  if (draftProfileName.trim()) void saveProfileName();
                  else setDraftProfileName(profileName);
                }}
                autoFocus
                maxLength={40}
                returnKeyType="done"
                placeholder="Your name"
                placeholderTextColor={Colors.textMuted}
                accessibilityLabel="Profile display name"
                style={styles.profileNameInput}
              />
            ) : (
              <Text style={styles.profileName}>{profileName}</Text>
            )}
            <Text style={styles.profileSub}>VibeRx™ Music + Video · All Formats · Unlimited</Text>
          </View>
          <Pressable
            onPress={() => {
              if (editingProfileName) void saveProfileName();
              else {
                setDraftProfileName(profileName);
                setEditingProfileName(true);
              }
            }}
            style={styles.profileEditButton}
            accessibilityLabel={editingProfileName ? 'Save profile name' : 'Edit profile name'}
          >
            <MaterialIcons name={editingProfileName ? 'check' : 'edit'} size={18} color={Colors.primary} />
          </Pressable>
          <View style={styles.proBadge}>
            <MaterialIcons name="auto-awesome" size={12} color={Colors.textOnPrimary} />
            <Text style={styles.proBadgeText}>PRO</Text>
          </View>
        </View>

        {/* Audio Quality */}
        <SettingsSection title="Audio Quality" icon="high-quality">
          <View style={styles.qualityList}>
            {QUALITY_OPTIONS.map(opt => (
              <Pressable
                key={opt.id}
                style={({ pressed }) => [styles.qualityItem, defaultQuality === opt.id && styles.qualityItemActive, pressed && { opacity: 0.8 }]}
                onPress={() => setDefaultQuality(opt.id)}
              >
                <View style={styles.qualityIcon}>
                  <MaterialIcons name={opt.icon as any} size={18} color={defaultQuality === opt.id ? Colors.primary : Colors.textSecondary} />
                </View>
                <View style={styles.qualityTexts}>
                  <Text style={[styles.qualityLabel, defaultQuality === opt.id && { color: Colors.primary }]}>{opt.label}</Text>
                  <Text style={styles.qualitySub}>{opt.description}</Text>
                </View>
                {defaultQuality === opt.id ? (
                  <MaterialIcons name="check-circle" size={20} color={Colors.primary} />
                ) : (
                  <View style={styles.qualityRadio} />
                )}
              </Pressable>
            ))}
          </View>
        </SettingsSection>

        {/* 32-Band EQ */}
        <SettingsSection title="Equalizer" icon="graphic-eq">
          {/* Preset Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.eqPresets}>
            {EQ_PRESETS.map(p => (
              <Pressable
                key={p.name}
                onPress={() => setActiveEQ(p.name)}
                style={[styles.eqChip, activeEQ === p.name && styles.eqChipActive]}
              >
                <Text style={[styles.eqChipText, activeEQ === p.name && styles.eqChipTextActive]}>{p.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          {/* EQ Bars */}
          <View style={styles.eqBars}>
            {EQ_BANDS.map((band, i) => {
              const val = activePreset.bands[i] || 0;
              const fillHeight = Math.max(6, 44 + val * 4);
              return (
                <View key={band} style={styles.eqBarCol}>
                  <View style={styles.eqBarTrack}>
                    <View style={[
                      styles.eqBarFill,
                      { height: fillHeight },
                      val > 0 && { backgroundColor: Colors.primary },
                      val < 0 && { backgroundColor: Colors.auroraBlue },
                    ]} />
                  </View>
                  <Text style={styles.eqBandLabel}>{band}</Text>
                </View>
              );
            })}
          </View>
        </SettingsSection>

        {/* Playback */}
        <SettingsSection title="Playback" icon="play-circle">
          <ToggleRow icon="shuffle" label="Crossfade" subtitle="Smooth 3-second transition" value={crossfade} onToggle={setCrossfade} />
          <ToggleRow icon="volume-up" label="Volume Normalization" subtitle="Consistent volume across tracks" value={normalizeVolume} onToggle={setNormalizeVolume} />
          <ToggleRow icon="lyrics" label="Synchronized Lyrics" subtitle="Show lyrics while playing" value={showLyrics} onToggle={setShowLyrics} />
          <ToggleRow icon="skip-next" label="Gapless Playback" subtitle="No gap between tracks" value={gaplessPlayback} onToggle={setGaplessPlayback} />
        </SettingsSection>

        {/* AI Features */}
        <SettingsSection title="AI Features" icon="auto-awesome">
          <ToggleRow icon="auto-awesome" label="VibeRx AI" subtitle="Smart recommendations & DJ mode" value={aiFeatures} onToggle={setAiFeatures} gold />
          <NavRow icon="mood" label="Mood Detection" subtitle="Auto-detect mood from listening habits" />
          <NavRow icon="record-voice-over" label="Voice Commands" subtitle="Control playback with your voice" />
          <NavRow icon="batch-prediction" label="AI Playlist Generator" subtitle="Create playlists from a prompt" />
        </SettingsSection>

        {/* Magic AI */}
        <SettingsSection title="Magic AI" icon="auto-awesome">
          <ToggleRow icon="shuffle" label="Magic Shuffle" subtitle="Never repeat a song until every track is played" value={magicShuffle} onToggle={() => setMagicShuffle(v => !v)} gold />
          <ToggleRow icon="all-inclusive" label="Magic Mix" subtitle="Mood-aware mashup and seamless mix queue" value={magicMix} onToggle={() => setMagicMix(v => !v)} gold />
          <NavRow icon="mood" label="Mood Radio" subtitle="Happy · Sad · Love · Focus · Party · Sleep" />
        </SettingsSection>

        {/* Device Sound */}
        <SettingsSection title="Device Sound" icon="speaker">
          {(['automatic', 'earphones', 'headphones', 'soundbar', 'speaker'] as const).map(profile => (
            <Pressable
              key={profile}
              style={({ pressed }) => [styles.navRow, outputProfile === profile && styles.qualityItemActive, pressed && { opacity: 0.8 }]}
              onPress={() => setOutputProfile(profile)}
            >
              <View style={styles.navRowIcon}>
                <MaterialIcons name={profile === 'soundbar' ? 'speaker' : profile === 'earphones' ? 'earbuds' : 'headphones'} size={18} color={Colors.textSecondary} />
              </View>
              <View style={styles.navRowTexts}>
                <Text style={styles.navRowLabel}>{profile === 'automatic' ? 'Auto Detect' : profile[0].toUpperCase() + profile.slice(1)}</Text>
                <Text style={styles.navRowSub}>Optimized output profile</Text>
              </View>
              {outputProfile === profile && <MaterialIcons name="check-circle" size={20} color={Colors.primary} />}
            </Pressable>
          ))}
          {(['off', 'surround', 'dolby-atmos'] as const).map(mode => (
            <Pressable
              key={mode}
              style={({ pressed }) => [styles.navRow, spatialMode === mode && styles.qualityItemActive, pressed && { opacity: 0.8 }]}
              onPress={() => setSpatialMode(mode)}
            >
              <View style={styles.navRowTexts}>
                <Text style={styles.navRowLabel}>{mode === 'dolby-atmos' ? 'Dolby Atmos' : mode === 'surround' ? 'Virtual Surround' : 'Spatial Audio Off'}</Text>
                <Text style={styles.navRowSub}>{mode === 'dolby-atmos' ? 'Uses device/provider support when available' : 'Software output mode'}</Text>
              </View>
              {spatialMode === mode && <MaterialIcons name="check-circle" size={20} color={Colors.primary} />}
            </Pressable>
          ))}
        </SettingsSection>

        {/* Language */}
        <SettingsSection title="Language & Region" icon="translate">
          <Pressable
            style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surfaceHighlight }]}
            onPress={() => setShowLangPicker(!showLangPicker)}
          >
            <View style={styles.navRowIcon}>
              <MaterialIcons name="translate" size={18} color={Colors.textSecondary} />
            </View>
            <View style={styles.navRowTexts}>
              <Text style={styles.navRowLabel}>Music Language</Text>
              <Text style={styles.navRowSub}>{selectedLang}</Text>
            </View>
            <MaterialIcons name={showLangPicker ? 'expand-less' : 'expand-more'} size={20} color={Colors.textMuted} />
          </Pressable>
          {showLangPicker && (
            <ScrollView style={styles.langPicker} showsVerticalScrollIndicator={false}>
              {LANGUAGES.map(lang => (
                <Pressable
                  key={lang}
                  style={({ pressed }) => [styles.langOption, selectedLang === lang && styles.langOptionActive, pressed && { opacity: 0.7 }]}
                  onPress={() => { setSelectedLang(lang); setShowLangPicker(false); }}
                >
                  <Text style={[styles.langOptionText, selectedLang === lang && { color: Colors.primary }]}>{lang}</Text>
                  {selectedLang === lang && <MaterialIcons name="check" size={16} color={Colors.primary} />}
                </Pressable>
              ))}
            </ScrollView>
          )}
        </SettingsSection>

        {/* Data & Storage */}
        <SettingsSection title="Data & Storage" icon="data-usage">
          <ToggleRow icon="wifi" label="Wi-Fi Only Downloads" subtitle="Only download over Wi-Fi" value={wifiOnly} onToggle={setWifiOnly} />
          <ToggleRow icon="data-saver-on" label="Data Saver Mode" subtitle="Reduce streaming quality on mobile data" value={dataSaver} onToggle={setDataSaver} />
          <NavRow icon="folder-open" label="Storage Location" subtitle="Internal Storage · 8.4 MB used" />
          <NavRow icon="delete-sweep" label="Clear Cache" subtitle="Free up temporary files" />
        </SettingsSection>

        {/* Connected Platforms */}
        <SettingsSection title="Connected Platforms" icon="link">
          {MUSIC_PLATFORMS.slice(0, 5).map(p => (
            <Pressable
              key={p.id}
              style={({ pressed }) => [styles.platformRow, pressed && { backgroundColor: Colors.surfaceHighlight }]}
            >
              <View style={[styles.platformDot, { backgroundColor: p.color + '22' }]}>
                <MaterialIcons name={p.icon as any} size={18} color={p.color} />
              </View>
              <Text style={styles.platformName}>{p.name}</Text>
              <Text style={styles.platformConnect}>Connect</Text>
            </Pressable>
          ))}
        </SettingsSection>

        {/* About */}
        <SettingsSection title="About" icon="info-outline">
          <Pressable onPress={() => router.push({ pathname: '/logo-preview' as any })} style={({ pressed }) => [pressed && { opacity: 0.75 }]}>
            <NavRow icon="palette" label="Preview VibeRx™ Logo" subtitle="App icon · widgets · lockscreen" />
          </Pressable>
          <NavRow icon="widgets" label="Widgets" subtitle="Mini, compact, and full VibeRx player" />
          <NavRow icon="phone-locked" label="Lockscreen Player" subtitle="Glassmorphism + system media controls" />
          <NavRow icon="info-outline" label="About VibeRx™" subtitle="Version 1.0.0 · Build 100" />
          <NavRow icon="privacy-tip" label="Privacy Policy" />
          <NavRow icon="description" label="Terms of Service" />
          <NavRow icon="star-rate" label="Rate VibeRx™" />
          <NavRow icon="share" label="Share App" />
        </SettingsSection>

        {/* Hidden folders */}
        <SettingsSection title="Hidden Media Folders" icon="folder-off">
          <NavRow
            icon="add-folder"
            label="Hide a folder"
            subtitle={hiddenFolders.length ? `${hiddenFolders.length} folder(s) hidden` : 'No folders hidden'}
          />
          <NavRow icon="visibility-off" label="Scan excluded folders" subtitle="Folders are excluded from library, search, and playlists" />
        </SettingsSection>

        {/* Anchors */}
        <View style={styles.anchors}>
          <Text style={styles.anchorsTitle}>Settings overview</Text>
          <Text style={styles.anchorsSub}>Profile · Audio · AI · Device · Storage · Platforms</Text>
        </View>

      </ScrollView>

      {showPlayer && (
        <View style={[styles.miniPlayerWrapper, { marginBottom: insets.bottom > 0 ? 0 : Spacing.xs }]}>
          <MiniPlayer />
        </View>
      )}
    </View>
  );
}

function SettingsSection({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <View style={secStyles.container}>
      <View style={secStyles.header}>
        <MaterialIcons name={icon as any} size={14} color={Colors.primary} />
        <Text style={secStyles.title}>{title}</Text>
      </View>
      <View style={secStyles.card}>{children}</View>
    </View>
  );
}

function ToggleRow({ icon, label, subtitle, value, onToggle, gold }: {
  icon: string; label: string; subtitle?: string; value: boolean; onToggle: (v: boolean) => void; gold?: boolean;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={[styles.navRowIcon, gold && styles.navRowIconGold]}>
        <MaterialIcons name={icon as any} size={18} color={gold ? Colors.primary : Colors.textSecondary} />
      </View>
      <View style={styles.navRowTexts}>
        <Text style={styles.navRowLabel}>{label}</Text>
        {subtitle && <Text style={styles.navRowSub}>{subtitle}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: Colors.border, true: Colors.primaryDim }}
        thumbColor={value ? Colors.primary : Colors.textMuted}
      />
    </View>
  );
}

function NavRow({ icon, label, subtitle }: { icon: string; label: string; subtitle?: string }) {
  return (
    <Pressable style={({ pressed }) => [styles.navRow, pressed && { backgroundColor: Colors.surfaceHighlight }]}>
      <View style={styles.navRowIcon}>
        <MaterialIcons name={icon as any} size={18} color={Colors.textSecondary} />
      </View>
      <View style={styles.navRowTexts}>
        <Text style={styles.navRowLabel}>{label}</Text>
        {subtitle && <Text style={styles.navRowSub}>{subtitle}</Text>}
      </View>
      <MaterialIcons name="chevron-right" size={20} color={Colors.textMuted} />
    </Pressable>
  );
}

function AnchorRow({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.anchorRow, pressed && { backgroundColor: Colors.surfaceHighlight }]}
      onPress={onPress}
    >
      <Text style={styles.anchorLabel}>{label}</Text>
      <MaterialIcons name="chevron-right" size={16} color={Colors.textMuted} />
    </Pressable>
  );
}

const secStyles = StyleSheet.create({
  container: { marginBottom: Spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.sm, marginBottom: Spacing.xs },
  title: { color: Colors.textMuted, fontSize: FontSize.xs, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold, textTransform: 'uppercase', letterSpacing: 1.2 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm,
  },
  title: { color: Colors.textPrimary, fontSize: FontSize.display, fontWeight: FontWeight.black, fontFamily: FontFamily.black },
  version: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular, paddingBottom: 4 },
  content: { padding: Spacing.md, gap: Spacing.xs, paddingBottom: 40 },

  profileCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg, padding: Spacing.md,
    marginBottom: Spacing.md, gap: Spacing.md,
    borderWidth: 1, borderColor: Colors.primaryGlow,
  },
  avatarRing: {
    width: 62, height: 62, borderRadius: 31,
    borderWidth: 2, borderColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatar: {
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  profileInfo: { flex: 1, gap: 3 },
  profileName: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold },
  profileNameInput: { color: Colors.textPrimary, fontSize: FontSize.lg, fontFamily: FontFamily.bold, padding: 0, minWidth: 120 },
  profileEditButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primaryUltraSoft, borderRadius: BorderRadius.full },
  profileSub: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular, lineHeight: 16 },
  proBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.full,
  },
  proBadgeText: { color: Colors.textOnPrimary, fontSize: 11, fontWeight: FontWeight.black, fontFamily: FontFamily.black },

  qualityList: { paddingVertical: Spacing.xs },
  qualityItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2, gap: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border, minHeight: 56,
  },
  qualityItemActive: { backgroundColor: Colors.primaryUltraSoft },
  qualityIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.surfaceHighlight, alignItems: 'center', justifyContent: 'center',
  },
  qualityTexts: { flex: 1, gap: 2 },
  qualityLabel: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
  qualitySub: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular },
  qualityRadio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: Colors.border,
  },

  eqPresets: { flexDirection: 'row', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.xs },
  eqChip: {
    paddingHorizontal: Spacing.sm, paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceHighlight,
    borderWidth: 1, borderColor: Colors.border,
  },
  eqChipActive: { backgroundColor: Colors.primaryGlow, borderColor: Colors.primaryDim },
  eqChipText: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
  eqChipTextActive: { color: Colors.primary, fontWeight: FontWeight.bold },
  eqBars: {
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.md, gap: Spacing.xs,
  },
  eqBarCol: { alignItems: 'center', gap: 4, flex: 1 },
  eqBarTrack: {
    width: '100%', height: 60,
    backgroundColor: Colors.surfaceHighlight,
    borderRadius: 3, justifyContent: 'flex-end', overflow: 'hidden',
  },
  eqBarFill: { width: '100%', backgroundColor: Colors.textMuted, borderRadius: 3 },
  eqBandLabel: { color: Colors.textMuted, fontSize: 8, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },

  toggleRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    gap: Spacing.sm, minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  navRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    gap: Spacing.sm, minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  navRowIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.surfaceHighlight, alignItems: 'center', justifyContent: 'center',
  },
  navRowIconGold: { backgroundColor: Colors.primaryUltraSoft },
  navRowTexts: { flex: 1, gap: 2 },
  navRowLabel: { color: Colors.textPrimary, fontSize: FontSize.md, fontFamily: FontFamily.regular },
  navRowSub: { color: Colors.textMuted, fontSize: FontSize.xs, fontFamily: FontFamily.regular },

  langPicker: { maxHeight: 200 },
  langOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, minHeight: 44,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  langOptionActive: { backgroundColor: Colors.primaryUltraSoft },
  langOptionText: { color: Colors.textSecondary, fontSize: FontSize.md, fontFamily: FontFamily.regular },

  platformRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    gap: Spacing.md, minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  platformDot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  platformName: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md, fontFamily: FontFamily.regular },
  platformConnect: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold, fontFamily: FontFamily.semibold },

  miniPlayerWrapper: { position: 'absolute', bottom: 0, left: 0, right: 0 },

  anchors: { padding: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border, marginTop: Spacing.md },
  anchorRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md,
    minHeight: 48, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  anchorLabel: { color: Colors.textPrimary, fontSize: FontSize.md, fontFamily: FontFamily.regular },

  anchorsTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold, fontFamily: FontFamily.bold, marginBottom: 4 },
  anchorsSub: { color: Colors.textMuted, fontSize: FontSize.sm, fontFamily: FontFamily.regular, marginBottom: Spacing.md },

  themeRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  themeCard: {
    flex: 1, padding: Spacing.sm, borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  themeCardActive: { borderColor: Colors.primary },
  themeSwatch: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 8,
  },
  themeAccent: { width: 12, height: 12, borderRadius: 6 },
  themeName: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium, fontFamily: FontFamily.medium },
});
