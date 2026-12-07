import QiblaCompass from '@/components/QiblaCompass';
import Colors, { accentPalettes } from '@/constants/Colors';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { useSettings } from '@/hooks/useSettings';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function QiblaScreen() {
  const { settings } = useSettings();
  const prayerTimes = usePrayerTimes(settings || null);

  if (!settings) {
    return null;
  }

  const themeColors = Colors[settings.theme === 'system' ? 'light' : settings.theme];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <View style={styles.container}>
        <View style={styles.header}>
          {/* Decorative Islamic border top */}
          <Text style={[styles.decorativeText, { color: accentPalettes[settings.accentColor].primary }]}>
            ✧ ✦ ✧ ✦ ✧
          </Text>
          <Text style={[styles.title, { color: themeColors.text }]}>Qibla Direction</Text>
          <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
            {settings.location.name}
          </Text>
        </View>

        <View style={styles.compassContainer}>
          <QiblaCompass qiblaBearing={prayerTimes?.qiblaDirection ?? null} />
        </View>
        
        <View style={styles.instructions}>
          <Text style={[styles.instructionText, { color: themeColors.textSecondary }]}>
            Hold your device flat and rotate it to align the needle.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
  },
  decorativeText: {
    fontSize: 18,
    marginBottom: 8,
    letterSpacing: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 4,
  },
  compassContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructions: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  instructionText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
