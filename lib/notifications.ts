/**
 * notifications.ts  —  Public API (safe to import anywhere)
 *
 * This file contains ZERO static references to expo-notifications.
 * The real implementation lives in notificationsImpl.ts and is loaded
 * lazily via require() at call-time so it never runs during module evaluation
 * in Expo Go (where expo-notifications crashes on load in SDK 53+).
 */

import Constants from 'expo-constants';

// Detect Expo Go at module load time (expo-constants is safe to import)
const isExpoGo = Constants.appOwnership === 'expo';

// ── Permission ─────────────────────────────────────────────────

export async function requestNotificationPermission(): Promise<boolean> {
  if (isExpoGo) {
    console.log('[notifications] Skipped in Expo Go — use a dev build for adhan alerts');
    return false;
  }
  try {
    const impl = require('./notificationsImpl');
    return await impl.requestNotificationPermission();
  } catch (e) {
    console.warn('[notifications] requestNotificationPermission failed:', e);
    return false;
  }
}

/**
 * Check the current notification permission status WITHOUT requesting.
 * Returns null in Expo Go (can't check — not a real denial).
 */
export async function checkNotificationPermission(): Promise<boolean | null> {
  if (isExpoGo) {
    return null; // Unknown in Expo Go — don't show as denied
  }
  try {
    const impl = require('./notificationsImpl');
    return await impl.checkNotificationPermission();
  } catch (e) {
    return null;
  }
}

// ── Schedule ───────────────────────────────────────────────────

export async function rescheduleAllNotifications(): Promise<void> {
  if (isExpoGo) {
    return;
  }
  try {
    const impl = require('./notificationsImpl');
    await impl.rescheduleAllNotifications();
  } catch (e) {
    console.warn('[notifications] rescheduleAllNotifications failed:', e);
  }
}

/**
 * Schedules a one-off test Adhan notification (defaults to 5 seconds from now).
 * Returns false in Expo Go or if permission is denied.
 */
export async function scheduleTestAdhanNotification(delaySeconds = 5): Promise<boolean> {
  if (isExpoGo) {
    console.log('[notifications] Test alert skipped in Expo Go');
    return false;
  }
  try {
    const impl = require('./notificationsImpl');
    return await impl.scheduleTestAdhanNotification(delaySeconds);
  } catch (e) {
    console.warn('[notifications] scheduleTestAdhanNotification failed:', e);
    return false;
  }
}
