import PermissionBanner from '@/components/PermissionBanner';
import Colors, { accentPalettes } from '@/constants/Colors';
import { useLocation } from '@/hooks/useLocation';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { useSettings } from '@/hooks/useSettings';
import { PRAYER_ICONS } from '@/lib/constants';
import { formatTime, getCurrentPrayer, getNextPrayer, getTimeUntil } from '@/lib/prayerTimes';
import { Feather, Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useColorScheme as useDeviceColorScheme,
    View,
} from 'react-native';

export default function HomeScreen() {
  const { settings, loading: settingsLoading, updateLocation } = useSettings();
  const deviceScheme = useDeviceColorScheme();

  const resolvedTheme =
    settings?.theme === 'system'
      ? deviceScheme ?? 'dark'
      : settings?.theme ?? 'dark';
  const isDark = resolvedTheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;
  const accentKey = settings?.accentColor ?? 'tealMosque';
  const accent = accentPalettes[accentKey as keyof typeof accentPalettes] ?? accentPalettes.tealMosque;

  const { location, error: locationError, loading: locationLoading } = useLocation(settings?.location?.manual ?? false);

  // Sync GPS location into settings (for prayer time calculations)
  useEffect(() => {
    if (location && settings && !settings.location.manual) {
      updateLocation(location);
    }
  }, [location?.latitude, location?.longitude]);

  // Always prefer the live geocoded name; fall back to cached name
  const displayLocationName =
    (!settings?.location?.manual && location?.name)
      ? location.name
      : settings?.location?.name ?? 'Locating…';

  const prayerTimes = usePrayerTimes(settings);

  // Countdown timer
  const [countdown, setCountdown] = useState('');
  const [nextLabel, setNextLabel] = useState('');
  const [showSun, setShowSun] = useState(false);

  useEffect(() => {
    if (!prayerTimes) return;
    const tick = () => {
      const next = getNextPrayer(prayerTimes.entries);
      if (next) {
        const t = getTimeUntil(next.start);
        setCountdown(
          `${String(t.hours).padStart(2, '0')}:${String(t.minutes).padStart(2, '0')}:${String(t.seconds).padStart(2, '0')}`
        );
        setNextLabel(next.displayName);
      } else {
        setCountdown('--:--:--');
        setNextLabel('');
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [prayerTimes]);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  if (settingsLoading || !prayerTimes) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={accent.primary} />
      </View>
    );
  }

  const currentPrayer = getCurrentPrayer(prayerTimes.entries);
  const tf = settings?.timeFormat ?? '12h';

  const now = new Date();
  const todayStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Hijri date using built-in Intl API
  const hijriStr = (() => {
    try {
      return now.toLocaleDateString('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  })();

  const GoldAccent = '#D4A843';

  // Filter prayers based on toggle
  const filteredEntries = prayerTimes.entries.filter(
    (e) => showSun || (e.name !== 'sunrise' && e.name !== 'sunset')
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={accent.primary} />}
      >
        {/* Header - Prominent Current/Next Display */}
        <View style={[styles.header, { backgroundColor: accent.primary }]}>
          <View style={styles.locationRow}>
            <Ionicons name="location-sharp" size={16} color="white" />
            <Text style={styles.headerLocation}>{displayLocationName}</Text>
          </View>
          <Text style={styles.headerDate}>{todayStr}</Text>
          {hijriStr ? <Text style={styles.headerDateHijri}>{hijriStr}</Text> : null}

          {/* Current Prayer Emphasis */}
          <View style={styles.currentPrayerBox}>
            <Text style={[styles.currentPrayerLabel, { color: GoldAccent }]}>
              Current Prayer
            </Text>
            <Text style={styles.currentPrayerName}>
              {currentPrayer?.displayName ?? 'None'}
            </Text>
          </View>
          
          <Text style={[styles.bismillah, { color: GoldAccent }]}>
            ﷽
          </Text>
        </View>

        {/* Countdown Card (Next Prayer) */}
        {nextLabel ? (
          <View style={[styles.countdownCard, { backgroundColor: colors.surfaceElevated, borderColor: GoldAccent }]}>
            <Text style={[styles.countdownLabel, { color: colors.textSecondary }]}>
              Time until <Text style={{ color: colors.text, fontWeight: '700' }}>{nextLabel}</Text>
            </Text>
            <Text style={[styles.countdownTime, { color: accent.primary }]}>{countdown}</Text>
          </View>
        ) : null}

        {/* Location Permission Banner */}
        {locationError && (
          <View style={styles.permBannerWrap}>
            <PermissionBanner
              message="⚠️ Location permission denied. Prayer times may be inaccurate."
            />
          </View>
        )}

        {/* Isolated Prayer List Box */}
        <View style={[styles.listContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* List Header & Toggle */}
          <View style={styles.listHeaderRow}>
            <Text style={[styles.listHeaderTitle, { color: colors.text }]}>Today's Times</Text>
            <TouchableOpacity onPress={() => setShowSun(!showSun)} style={styles.sunToggle}>
              <Feather 
                name={showSun ? "eye" : "eye-off"} 
                size={18} 
                color={colors.textSecondary} 
              />
              <Text style={[styles.sunToggleText, { color: colors.textSecondary }]}>
                {showSun ? 'Hide' : 'Show'} Sunrise/Sunset
              </Text>
            </TouchableOpacity>
          </View>

          {/* Prayer Rows */}
          <View style={styles.prayerList}>
            {filteredEntries.map((entry) => {
              const isCurrent = currentPrayer?.name === entry.name;
              const iconDef = PRAYER_ICONS[entry.name];
              const isSunTime = entry.name === 'sunrise' || entry.name === 'sunset';
              
              return (
                <View
                  key={entry.name}
                  style={[
                    styles.prayerRow,
                    {
                      backgroundColor: isCurrent ? accent.primary + '15' : 'transparent',
                      borderLeftColor: isCurrent ? GoldAccent : 'transparent',
                      borderLeftWidth: isCurrent ? 4 : 4, // keep padding consistent
                      opacity: isSunTime ? 0.7 : 1, // deemphasize sun times slightly
                      borderRadius: isCurrent ? 12 : 0,
                    },
                  ]}
                >
                  <View style={styles.prayerRowLeft}>
                    {iconDef.family === 'Feather' ? (
                      <Feather name={iconDef.name as any} size={22} color={isCurrent ? accent.primary : colors.textSecondary} />
                    ) : (
                      <Ionicons name={iconDef.name as any} size={22} color={isCurrent ? accent.primary : colors.textSecondary} />
                    )}
                    <View>
                      <Text
                        style={[
                          styles.prayerName,
                          { color: isCurrent ? accent.primary : colors.text },
                          isCurrent && styles.prayerNameActive,
                        ]}
                      >
                        {entry.displayName}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.prayerRowRight}>
                    <Text style={[styles.prayerTime, { color: colors.text }]}>
                      {formatTime(entry.start, tf)}
                    </Text>
                    {/* Only show end time if it's an actual prayer, not sunrise/sunset */}
                    {!isSunTime && (
                      <Text style={[styles.prayerEndTime, { color: colors.textSecondary }]}>
                        Ends {formatTime(entry.end, tf)}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingBottom: 40 },
  permBannerWrap: { marginHorizontal: 16, marginTop: 16 },
  header: {
    paddingTop: 50,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 4 },
  headerLocation: { fontSize: 15, fontWeight: '600', color: '#fff', opacity: 0.95 },
  headerDate: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 2 },
  headerDateHijri: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginBottom: 10, fontStyle: 'italic' },
  
  currentPrayerBox: { alignItems: 'center', marginBottom: 8 },
  currentPrayerLabel: { fontSize: 13, textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: '700', marginBottom: 4 },
  currentPrayerName: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  bismillah: { fontSize: 26, marginTop: 6, opacity: 0.8 },
  
  countdownCard: {
    marginHorizontal: 16,
    marginTop: -24,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  countdownLabel: { fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, fontWeight: '500' },
  countdownTime: { fontSize: 44, fontWeight: '300', fontVariant: ['tabular-nums'], letterSpacing: 2 },
  
  listContainer: {
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(150,150,150,0.2)',
  },
  listHeaderTitle: { fontSize: 18, fontWeight: '700' },
  sunToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 8 },
  sunToggleText: { fontSize: 13, fontWeight: '600' },
  
  prayerList: { paddingHorizontal: 8, paddingBottom: 12, paddingTop: 8 },
  prayerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginVertical: 2,
  },
  prayerRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  prayerName: { fontSize: 16, fontWeight: '500', letterSpacing: 0.3 },
  prayerNameActive: { fontWeight: '700', fontSize: 17 },
  prayerRowRight: { alignItems: 'flex-end' },
  prayerTime: { fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  prayerEndTime: { fontSize: 11, marginTop: 2, fontVariant: ['tabular-nums'], opacity: 0.8 },
});
