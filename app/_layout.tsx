// Mr.Charan — VibeRx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { AlertProvider } from '@/template';
import { PlayerProvider } from '@/contexts/PlayerContext';
import { LibraryProvider } from '@/contexts/LibraryContext';
import { AuroraProvider } from '@/contexts/AuroraContext';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Rosemary: require('@/assets/fonts/Rosemary.ttf'),
  });

  if (!fontsLoaded) return null;

  return (
    <AlertProvider>
      <SafeAreaProvider>
        <AuroraProvider>
          <LibraryProvider>
            <PlayerProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
            </PlayerProvider>
          </LibraryProvider>
        </AuroraProvider>
      </SafeAreaProvider>
    </AlertProvider>
  );
}
