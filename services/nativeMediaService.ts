import { NativeModules, Platform } from 'react-native';

const Native = NativeModules.VibeRxNative;

export interface EqualizerBand {
  band: number;
  frequency: number;
  level: number;
  min: number;
  max: number;
}

export const nativeMediaService = {
  startMediaService(title: string, artist: string, isPlaying: boolean) {
    if (Platform.OS === 'android') Native?.startMediaService(title, artist, isPlaying);
  },
  updatePlayback(title: string, artist: string, isPlaying: boolean) {
    if (Platform.OS === 'android') Native?.updatePlayback(title, artist, isPlaying);
  },
  stopMediaService() {
    if (Platform.OS === 'android') Native?.stopMediaService();
  },
  async hasOverlayPermission(): Promise<boolean> {
    return Platform.OS === 'android' ? Boolean(await Native?.hasOverlayPermission()) : false;
  },
  requestOverlayPermission() {
    if (Platform.OS === 'android') Native?.requestOverlayPermission();
  },
  showOverlay(title: string, artist: string, isPlaying: boolean) {
    if (Platform.OS === 'android') Native?.showOverlay(title, artist, isPlaying);
  },
  hideOverlay() {
    if (Platform.OS === 'android') Native?.hideOverlay();
  },
  async getEqualizerBands(): Promise<EqualizerBand[]> {
    return Platform.OS === 'android' ? (await Native?.getEqualizerBands()) || [] : [];
  },
  async setEqualizerBand(band: number, level: number) {
    if (Platform.OS === 'android') return Native?.setEqualizerBand(band, level);
  },
  releaseEqualizer() {
    if (Platform.OS === 'android') Native?.releaseEqualizer();
  },
};
