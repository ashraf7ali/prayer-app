import Colors, { accentPalettes, GoldAccent } from '@/constants/Colors';
import { useSettings } from '@/hooks/useSettings';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { useColorScheme as useDeviceColorScheme } from 'react-native';

export default function TabLayout() {
  const { settings } = useSettings();
  const deviceScheme = useDeviceColorScheme();

  const resolvedTheme =
    settings?.theme === 'system'
      ? deviceScheme ?? 'dark'
      : settings?.theme ?? 'dark';
  const isDark = resolvedTheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;
  
  // Safe fallback if accentColor is undefined during rapid hot reloads
  const accentKey = settings?.accentColor ?? 'tealMosque';
  const accent = accentPalettes[accentKey as keyof typeof accentPalettes] ?? accentPalettes.tealMosque;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: GoldAccent,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          height: 70,
          paddingBottom: 12,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Feather name="home" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="qibla"
        options={{
          title: 'Qibla',
          tabBarIcon: ({ color }) => <Feather name="compass" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Alerts',
          tabBarIcon: ({ color }) => <Feather name="bell" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <Ionicons name="settings-outline" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
