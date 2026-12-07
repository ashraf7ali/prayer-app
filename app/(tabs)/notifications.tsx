import PermissionBanner from '@/components/PermissionBanner';
import Colors, { accentPalettes } from '@/constants/Colors';
import { useSettings } from '@/hooks/useSettings';
import { DAYS_OF_WEEK, NOTIFIABLE_PRAYERS, PRAYER_DISPLAY_NAMES, PRAYER_ICONS, type PrayerName } from '@/lib/constants';
import { checkNotificationPermission, requestNotificationPermission, rescheduleAllNotifications, scheduleTestAdhanNotification } from '@/lib/notifications';
import {
    getNotificationSettings,
    saveNotificationSettings,
    type NotificationSettings,
    type PrayerNotificationConfig,
} from '@/lib/storage';
import { Feather, Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
// expo-av is loaded lazily inside functions to prevent crashing in Expo Go
import Constants from 'expo-constants';
const isExpoGo = Constants.appOwnership === 'expo';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    AppState,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    useColorScheme as useDeviceColorScheme,
    View,
} from 'react-native';

// ─── PrayerCard ───────────────────────────────────────────────────────────────

interface PrayerCardProps {
  prayer: PrayerName;
  config: PrayerNotificationConfig;
  accent: { primary: string };
  colors: any;
  GoldAccent: string;
  onToggleEnabled: () => void;
  onSave: (prayer: PrayerName, draft: PrayerNotificationConfig) => void;
}

function PrayerCard({ prayer, config, accent, colors, GoldAccent, onToggleEnabled, onSave }: PrayerCardProps) {
  const [draftDays, setDraftDays] = useState<number[]>(config.days);
  const [draftVolume, setDraftVolume] = useState<number>(config.volume);
  const [isDirty, setIsDirty] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const soundRef = useRef<any>(null);

  // Sync draft when parent config changes
  useEffect(() => {
    setDraftDays(config.days);
    setDraftVolume(config.volume);
    setIsDirty(false);
  }, [config.days.join(','), config.volume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { stopAudio(); };
  }, []);

  const stopAudio = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
    } catch {}
    setIsPlaying(false);
  };

  const playAudioAtVolume = async (volume: number) => {
    if (isExpoGo) return; // expo-av not available in Expo Go
    try {
      const { Audio } = require('expo-av');
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

      if (soundRef.current) {
        await soundRef.current.setVolumeAsync(volume);
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded && !status.isPlaying) {
          await soundRef.current.replayAsync();
        }
        return;
      }

      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/audio/adhan_ahmad_al_misry.mp3'),
        { shouldPlay: true, volume, isLooping: false }
      );
      soundRef.current = sound;
      setIsPlaying(true);

      sound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
          soundRef.current = null;
        }
      });
    } catch (err) {
      console.warn('[PrayerCard] Audio unavailable:', err);
      setIsPlaying(false);
    }
  };

  const handleSliderStart = () => {
    playAudioAtVolume(draftVolume);
  };

  const handleSliderChange = (v: number) => {
    const rounded = Math.round(v * 100) / 100;
    setDraftVolume(rounded);
    setIsDirty(true);
    soundRef.current?.setVolumeAsync(rounded).catch(() => {});
  };

  const handleSliderComplete = (v: number) => {
    const rounded = Math.round(v * 100) / 100;
    setDraftVolume(rounded);
    setIsDirty(true);
  };

  const handleToggleDay = (dayKey: number) => {
    const updated = draftDays.includes(dayKey)
      ? draftDays.filter((d) => d !== dayKey)
      : [...draftDays, dayKey].sort();
    setDraftDays(updated);
    setIsDirty(true);
  };

  const handleSave = async () => {
    await stopAudio();
    onSave(prayer, { ...config, days: draftDays, volume: draftVolume });
    setIsDirty(false);
  };

  const icon = PRAYER_ICONS[prayer];
  const displayName = PRAYER_DISPLAY_NAMES[prayer];

  return (
    <View style={[styles.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
      {/* Toggle row */}
      <View style={styles.toggleRow}>
        <View style={styles.toggleRowLeft}>
          {icon.family === 'Feather' ? (
            <Feather name={icon.name as any} size={24} color={colors.text} />
          ) : (
            <Ionicons name={icon.name as any} size={24} color={colors.text} />
          )}
          <Text style={[styles.prayerName, { color: colors.text }]}>
            {displayName}{prayer === 'dhuhr' ? " / Jumu'ah" : ''}
          </Text>
        </View>
        <Switch
          value={config.enabled}
          onValueChange={onToggleEnabled}
          trackColor={{ false: colors.border, true: GoldAccent + '80' }}
          thumbColor={config.enabled ? GoldAccent : colors.textSecondary}
        />
      </View>

      {config.enabled && (
        <>
          {/* Day picker */}
          <View style={styles.dayRow}>
            {DAYS_OF_WEEK.map((day) => {
              const active = draftDays.includes(day.key);
              return (
                <TouchableOpacity
                  key={day.key}
                  style={[
                    styles.dayChip,
                    {
                      backgroundColor: active ? accent.primary : colors.surface,
                      borderColor: active ? accent.primary : colors.border,
                      borderWidth: 1,
                    },
                  ]}
                  onPress={() => handleToggleDay(day.key)}
                >
                  <Text style={[styles.dayChipText, { color: active ? '#fff' : colors.textSecondary }]}>
                    {day.short}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Volume */}
          <View style={styles.volumeRow}>
            <View style={styles.volumeLabelRow}>
              <View style={styles.volumeLabelGroup}>
                <Feather name="volume-2" size={15} color={colors.textSecondary} />
                <Text style={[styles.volumeLabel, { color: colors.textSecondary }]}>Volume</Text>
              </View>
              {isPlaying && (
                <View style={styles.playingBadge}>
                  <Ionicons name="musical-notes" size={12} color={GoldAccent} />
                  <Text style={[styles.playingText, { color: GoldAccent }]}>Playing…</Text>
                </View>
              )}
            </View>
            <View style={styles.sliderWrap}>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                step={0.05}
                value={draftVolume}
                onTouchStart={handleSliderStart}
                onValueChange={handleSliderChange}
                onSlidingComplete={handleSliderComplete}
                minimumTrackTintColor={GoldAccent}
                maximumTrackTintColor={colors.border}
                thumbTintColor={GoldAccent}
              />
              <Text style={[styles.volumeVal, { color: colors.text }]}>
                {Math.round(draftVolume * 100)}%
              </Text>
            </View>
          </View>

          {/* Save button — only shows when changes are pending */}
          {isDirty && (
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: accent.primary }]}
              onPress={handleSave}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-circle" size={18} color="#fff" />
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function NotificationsScreen() {
  const { settings } = useSettings();
  const deviceScheme = useDeviceColorScheme();

  const resolvedTheme =
    settings?.theme === 'system'
      ? deviceScheme ?? 'dark'
      : settings?.theme ?? 'dark';
  const isDark = resolvedTheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;
  const accentKey = settings?.accentColor ?? 'tealMosque';
  const accent = accentPalettes[accentKey as keyof typeof accentPalettes] ?? accentPalettes.tealMosque;

  const [notifSettings, setNotifSettings] = useState<NotificationSettings | null>(null);
  const [permGranted, setPermGranted] = useState<boolean | null>(null);
  const [testCountdown, setTestCountdown] = useState<number | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, []);

  const handleTestAdhan = useCallback(async () => {
    if (testCountdown !== null) return;
    const scheduled = await scheduleTestAdhanNotification(5);
    if (!scheduled) {
      const granted = await checkNotificationPermission();
      setPermGranted(granted);
      return;
    }
    setPermGranted(true);
    setTestCountdown(5);
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    countdownTimerRef.current = setInterval(() => {
      setTestCountdown((prev) => {
        if (prev === null || prev <= 1) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  }, [testCountdown]);

  useEffect(() => {
    (async () => {
      await requestNotificationPermission();
      const granted = await checkNotificationPermission();
      setPermGranted(granted);
      const ns = await getNotificationSettings();
      setNotifSettings(ns);
    })();
  }, []);

  // Re-check permission when user returns from device settings
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (state) => {
      if (state === 'active') {
        const granted = await checkNotificationPermission();
        setPermGranted(granted);
      }
    });
    return () => sub.remove();
  }, []);

  const togglePrayer = useCallback(async (prayer: PrayerName) => {
    if (!notifSettings) return;
    const updated = {
      ...notifSettings,
      [prayer]: { ...notifSettings[prayer], enabled: !notifSettings[prayer].enabled },
    };
    setNotifSettings(updated);
    await saveNotificationSettings(updated);
    await rescheduleAllNotifications();
  }, [notifSettings]);

  const handleSave = useCallback(async (prayer: PrayerName, draft: PrayerNotificationConfig) => {
    if (!notifSettings) return;
    const updated = { ...notifSettings, [prayer]: draft };
    setNotifSettings(updated);
    await saveNotificationSettings(updated);
    await rescheduleAllNotifications();
  }, [notifSettings]);

  const GoldAccent = '#D4A843';

  if (!notifSettings) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={accent.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.header, { backgroundColor: accent.primary }]}>
          <Text style={[styles.headerDecorative, { color: GoldAccent }]}>✧ ✦ ✧ ✦ ✧</Text>
          <Text style={styles.headerTitle}>Adhan Alerts</Text>
          <Text style={styles.headerSub}>Customize notifications for each prayer</Text>
        </View>

        {permGranted === false && (
          <View style={styles.permBannerWrap}>
            <PermissionBanner
              message="⚠️ Notification permission denied. Please enable it in your device settings."
            />
          </View>
        )}

        <View style={styles.prayerList}>
          {!isExpoGo && (
            <TouchableOpacity
              style={[
                styles.testBtn,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: testCountdown !== null ? GoldAccent : GoldAccent + '66',
                },
              ]}
              onPress={handleTestAdhan}
              activeOpacity={0.8}
              disabled={testCountdown !== null}
            >
              <Feather
                name={testCountdown !== null ? 'clock' : 'bell'}
                size={18}
                color={GoldAccent}
              />
              <Text style={[styles.testBtnText, { color: colors.text }]}>
                {testCountdown !== null
                  ? `Adhan firing in ${testCountdown}s — lock phone or wait`
                  : 'Test Adhan Alert (5s)'}
              </Text>
            </TouchableOpacity>
          )}

          {NOTIFIABLE_PRAYERS.map((prayer) => (
            <PrayerCard
              key={prayer}
              prayer={prayer}
              config={notifSettings[prayer]}
              accent={accent}
              colors={colors}
              GoldAccent={GoldAccent}
              onToggleEnabled={() => togglePrayer(prayer)}
              onSave={handleSave}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingBottom: 40 },
  header: {
    paddingTop: 70,
    paddingBottom: 40,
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
  headerDecorative: { fontSize: 16, marginBottom: 12, letterSpacing: 6 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  permBannerWrap: { marginHorizontal: 16, marginTop: -16, zIndex: 10 },
  prayerList: { marginTop: 24, paddingHorizontal: 16, gap: 14 },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  testBtnText: { fontSize: 15, fontWeight: '700' },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggleRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  prayerName: { fontSize: 18, fontWeight: '600' },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, gap: 6 },
  dayChip: { flex: 1, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  dayChipText: { fontSize: 14, fontWeight: '700' },
  volumeRow: { marginTop: 20 },
  volumeLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  volumeLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  volumeLabel: { fontSize: 14, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  playingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(212,168,67,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  playingText: { fontSize: 12, fontWeight: '700' },
  sliderWrap: { flexDirection: 'row', alignItems: 'center' },
  slider: { flex: 1, height: 40 },
  volumeVal: { width: 44, textAlign: 'right', fontSize: 14, fontWeight: '700' },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 15, letterSpacing: 0.5 },
});
