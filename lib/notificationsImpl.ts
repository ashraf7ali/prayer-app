/**
 * notificationsImpl.ts
 *
 * The REAL expo-notifications implementation.
 * This file is ONLY ever require()'d at runtime inside functions — never
 * statically imported — so it is not evaluated at module load time in Expo Go.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { NOTIFIABLE_PRAYERS, PRAYER_DISPLAY_NAMES } from './constants';
import { computePrayerTimes } from './prayerTimes';
import { getNotificationSettings, getSettings } from './storage';

// ── Setup ──────────────────────────────────────────────────────

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ── Channel Setup ──────────────────────────────────────────────

async function ensureAndroidAdhanChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('adhan', {
    name: 'Adhan Notifications',
    importance: Notifications.AndroidImportance.MAX,
    sound: 'adhan_ahmad_al_misry.mp3',
    vibrationPattern: [0, 250, 250, 250],
  });
}

// ── Permission ─────────────────────────────────────────────────

export async function requestNotificationPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') {
    await ensureAndroidAdhanChannel();
    return true;
  }

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;

  await ensureAndroidAdhanChannel();
  return true;
}

/**
 * Check the current notification permission status without requesting.
 */
export async function checkNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

// ── Schedule ───────────────────────────────────────────────────

let isRescheduling = false;
let rescheduleQueued = false;

async function runReschedule(): Promise<void> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return;

  await ensureAndroidAdhanChannel();
  await Notifications.cancelAllScheduledNotificationsAsync();

  const settings = await getSettings();
  const notifSettings = await getNotificationSettings();

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const date = new Date();
    date.setDate(date.getDate() + dayOffset);

    const dayOfWeek = date.getDay();
    const isoDay = dayOfWeek === 0 ? 7 : dayOfWeek;

    const prayerTimes = computePrayerTimes(settings, date);
    const isFriday = date.getDay() === 5;

    for (const prayer of NOTIFIABLE_PRAYERS) {
      const config = notifSettings[prayer];
      if (!config || !config.enabled) continue;
      if (!config.days.includes(isoDay)) continue;

      const entry = prayerTimes.entries.find((e) => e.name === prayer);
      if (!entry) continue;
      if (entry.start.getTime() <= Date.now()) continue;

      const displayName =
        prayer === 'dhuhr' && isFriday ? "Jumu'ah" : PRAYER_DISPLAY_NAMES[prayer];

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${displayName} Prayer Time`,
          body: `It's time for ${displayName} prayer`,
          sound: 'adhan_ahmad_al_misry.mp3',
          data: { prayer, volume: config.volume },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: entry.start,
          channelId: Platform.OS === 'android' ? 'adhan' : undefined,
        },
      });
    }
  }
}

export async function rescheduleAllNotifications(): Promise<void> {
  if (isRescheduling) {
    rescheduleQueued = true;
    return;
  }

  isRescheduling = true;
  try {
    do {
      rescheduleQueued = false;
      await runReschedule();
    } while (rescheduleQueued);
  } finally {
    isRescheduling = false;
  }
}

/**
 * Schedules a one-off test Adhan notification `delaySeconds` from now
 * using the real Android `adhan` channel and custom MP3 sound.
 */
export async function scheduleTestAdhanNotification(delaySeconds = 5): Promise<boolean> {
  const granted = await requestNotificationPermission();
  if (!granted) return false;

  const triggerDate = new Date(Date.now() + delaySeconds * 1000);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Test Adhan Notification',
      body: 'Your Salah alert and Adhan sound are working properly.',
      sound: 'adhan_ahmad_al_misry.mp3',
      data: { prayer: 'test' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
      channelId: Platform.OS === 'android' ? 'adhan' : undefined,
    },
  });
  return true;
}
