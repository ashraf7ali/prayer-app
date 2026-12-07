import PermissionBanner from '@/components/PermissionBanner';
import Colors, { accentPalettes } from '@/constants/Colors';
import { useSettings } from '@/hooks/useSettings';
import { Magnetometer } from 'expo-sensors';
import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

interface QiblaCompassProps {
  qiblaBearing: number | null;
}

// 0 degrees is True North. Positive is clockwise.
export default function QiblaCompass({ qiblaBearing }: QiblaCompassProps) {
  const { settings } = useSettings();

  // ── All hooks MUST come before any conditional returns (Rules of Hooks) ──
  const [{ magHeading }, setMagData] = useState({ magHeading: 0, accuracy: 0 });
  const [hasPermissions, setHasPermissions] = useState<boolean | null>(null);
  const rotation = useSharedValue(0);

  useEffect(() => {
    let subscription: ReturnType<typeof Magnetometer.addListener> | null = null;

    const startMagnetometer = async () => {
      const { status } = await Magnetometer.requestPermissionsAsync();
      setHasPermissions(status === 'granted');

      if (status === 'granted') {
        Magnetometer.setUpdateInterval(100);
        subscription = Magnetometer.addListener((data) => {
          let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
          angle = angle - 90;
          if (angle < 0) angle += 360;
          setMagData({ magHeading: angle, accuracy: 1 });
        });
      }
    };

    if (Platform.OS !== 'web') {
      startMagnetometer();
    } else {
      setHasPermissions(false);
    }

    return () => {
      if (subscription) subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (qiblaBearing !== null) {
      let targetRotation = qiblaBearing - magHeading;
      const currentRotation = rotation.value;
      let diff = targetRotation - (currentRotation % 360);
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      rotation.value = withSpring(currentRotation + diff, { damping: 20, stiffness: 90 });
    }
  }, [magHeading, qiblaBearing]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  // ── Conditional rendering can now happen safely after all hooks ──
  const themeKey = settings?.theme === 'dark' ? 'dark' : 'light';
  const themeColors = Colors[themeKey];
  const accentKey = settings?.accentColor ?? 'tealMosque';
  const accent = accentPalettes[accentKey] ?? accentPalettes.tealMosque;

  if (!settings) {
    return null;
  }

  if (hasPermissions === false) {
    return (
      <View style={[styles.container, { backgroundColor: themeColors.surfaceElevated }]}>
        <PermissionBanner
          message="⚠️ Sensor permission denied. Compass requires device sensor access to determine Qibla direction."
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.outerRing, { borderColor: accent.primary }]}>
        {/* Cardinal Markers */}
        <Text style={[styles.cardinal, styles.north, { color: themeColors.text }]}>N</Text>
        <Text style={[styles.cardinal, styles.east, { color: themeColors.text }]}>E</Text>
        <Text style={[styles.cardinal, styles.south, { color: themeColors.text }]}>S</Text>
        <Text style={[styles.cardinal, styles.west, { color: themeColors.text }]}>W</Text>

        {/* The rotating needle */}
        <Animated.View style={[styles.needleContainer, animatedStyle]}>
          <View style={[styles.needleLine, { backgroundColor: accent.primary }]} />
          <View style={[styles.kaabaIcon, { backgroundColor: themeColors.surface || themeColors.border }]}>
            <Text style={styles.kaabaText}>🕋</Text>
          </View>
          <View style={styles.needleBase} />
        </Animated.View>
      </View>

      {qiblaBearing !== null && (
        <View style={styles.infoBox}>
          <Text style={[styles.infoLabel, { color: themeColors.textSecondary }]}>Qibla Bearing</Text>
          <Text style={[styles.infoValue, { color: accent.primary }]}>{Math.round(qiblaBearing)}°</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    textAlign: 'center',
    fontSize: 16,
    padding: 20,
  },
  outerRing: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 32,
  },
  cardinal: {
    position: 'absolute',
    fontSize: 18,
    fontWeight: '700',
  },
  north: { top: -30 },
  south: { bottom: -30 },
  east: { right: -30 },
  west: { left: -30 },
  needleContainer: {
    width: 50,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  needleLine: {
    width: 4,
    height: 100,
    position: 'absolute',
    top: 20,
    borderRadius: 2,
  },
  kaabaIcon: {
    position: 'absolute',
    top: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#D4A843', // Gold accent
  },
  kaabaText: {
    fontSize: 24,
  },
  needleBase: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#D4A843', // Gold accent
    position: 'absolute',
  },
  infoBox: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
});
