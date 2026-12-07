import type { AccentName } from '@/constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Types ──────────────────────────────────────────────────────

export interface LocationSettings {
  latitude: number;
  longitude: number;
  name: string;
  manual: boolean;
}

export interface AppSettings {
  calculationMethod: string;
  madhab: 'Shafi' | 'Hanafi';
  timeFormat: '12h' | '24h';
  theme: 'light' | 'dark' | 'system';
  accentColor: AccentName;
  highAltitudeRule: 'auto' | 'middleOfNight' | 'seventhOfNight' | 'twilightAngle';
  location: LocationSettings;
}

export interface PrayerNotificationConfig {
  enabled: boolean;
  days: number[]; // 1=Mon … 7=Sun
  volume: number; // 0–1
}

export type NotificationSettings = Record<string, PrayerNotificationConfig>;

// ── Defaults ───────────────────────────────────────────────────

const DEFAULT_SETTINGS: AppSettings = {
  calculationMethod: 'MoonsightingCommittee',
  madhab: 'Shafi',
  timeFormat: '12h',
  theme: 'system',
  accentColor: 'tealMosque',
  highAltitudeRule: 'auto',
  location: {
    latitude: 43.65,
    longitude: -79.38,
    name: 'Toronto, Ontario',
    manual: false,
  },
};

const DEFAULT_NOTIFICATION = (prayer: string): PrayerNotificationConfig => ({
  enabled: false,
  days: [1, 2, 3, 4, 5, 6, 7],
  volume: 0.8,
});

const KEYS = {
  settings: '@prayer_app_settings',
  notifications: '@prayer_app_notifications',
};

// ── Settings CRUD ──────────────────────────────────────────────

export async function getSettings(): Promise<AppSettings> {
  try {
    const json = await AsyncStorage.getItem(KEYS.settings);
    if (json) return { ...DEFAULT_SETTINGS, ...JSON.parse(json) };
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export async function updateSettings(partial: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const updated = { ...current, ...partial };
  await saveSettings(updated);
  return updated;
}

// ── Notification Settings CRUD ─────────────────────────────────

export async function getNotificationSettings(): Promise<NotificationSettings> {
  try {
    const json = await AsyncStorage.getItem(KEYS.notifications);
    if (json) {
      const stored = JSON.parse(json);
      // Ensure all prayers exist
      const defaults: NotificationSettings = {};
      for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
        defaults[p] = stored[p] ?? DEFAULT_NOTIFICATION(p);
      }
      return defaults;
    }
  } catch {}
  // Return defaults
  const defaults: NotificationSettings = {};
  for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    defaults[p] = DEFAULT_NOTIFICATION(p);
  }
  return defaults;
}

export async function saveNotificationSettings(ns: NotificationSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.notifications, JSON.stringify(ns));
}

export async function updatePrayerNotification(
  prayer: string,
  partial: Partial<PrayerNotificationConfig>
): Promise<NotificationSettings> {
  const current = await getNotificationSettings();
  current[prayer] = { ...current[prayer], ...partial };
  await saveNotificationSettings(current);
  return current;
}
