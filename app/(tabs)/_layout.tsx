// Mr.Charan — VibeRx
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontFamily } from '@/constants/theme';
import { FullPlayer } from '@/components/player/FullPlayer';

function TabLayoutInner() {
  const insets = useSafeAreaInsets();

  const tabBarHeight = Platform.select({ ios: insets.bottom + 60, android: insets.bottom + 60, default: 70 });
  const tabBarPB = Platform.select({ ios: insets.bottom + 8, android: insets.bottom + 8, default: 8 });

  return (
    <>
      <FullPlayer />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            height: tabBarHeight,
            paddingTop: 8,
            paddingBottom: tabBarPB,
            paddingHorizontal: 8,
            backgroundColor: Colors.surface,
            borderTopWidth: 1,
            borderTopColor: Colors.border,
          },
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarLabelStyle: { fontSize: 10, fontFamily: FontFamily.medium, marginTop: 2 },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => <MaterialIcons name="home" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: 'Search',
            tabBarIcon: ({ color, size }) => <MaterialIcons name="search" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="video"
          options={{
            title: 'Video',
            tabBarIcon: ({ color, size }) => <MaterialIcons name="video-library" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: 'Audio',
            tabBarIcon: ({ color, size }) => <MaterialIcons name="library-music" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'More',
            tabBarIcon: ({ color, size }) => <MaterialIcons name="more-horiz" size={size} color={color} />,
          }}
        />
        <Tabs.Screen name="downloads" options={{ href: null }} />
      </Tabs>
    </>
  );
}

export default function TabLayout() {
  return <TabLayoutInner />;
}
