/**
 * SettingsContext.tsx
 *
 * Single shared source of truth for AppSettings.
 * Wrap the root layout with <SettingsProvider> so all screens
 * share one React state — updates in Settings instantly reflect everywhere.
 */

import { rescheduleAllNotifications } from '@/lib/notifications';
import { getSettings, saveSettings, type AppSettings } from '@/lib/storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

interface SettingsContextValue {
  settings: AppSettings | null;
  loading: boolean;
  update: (partial: Partial<AppSettings>) => Promise<void>;
  updateLocation: (location: AppSettings['location']) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const PRAYER_TIME_KEYS: (keyof AppSettings)[] = [
  'calculationMethod',
  'madhab',
  'highAltitudeRule',
  'location',
];

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const settingsRef = useRef<AppSettings | null>(null);

  useEffect(() => {
    getSettings().then((s) => {
      settingsRef.current = s;
      setSettings(s);
      setLoading(false);
      // Keep the rolling 7-day Adhan schedule fresh on app launch
      rescheduleAllNotifications();
    });
  }, []);

  // Refresh the 7-day notification window whenever the app returns to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && settingsRef.current) {
        rescheduleAllNotifications();
      }
    });
    return () => sub.remove();
  }, []);

  const update = useCallback(async (partial: Partial<AppSettings>) => {
    const prev = settingsRef.current;
    if (!prev) return;
    const updated = { ...prev, ...partial };
    settingsRef.current = updated;
    setSettings(updated);
    await saveSettings(updated);

    const affectsPrayerTimes = PRAYER_TIME_KEYS.some(
      (k) => partial[k] !== undefined && partial[k] !== prev[k]
    );
    if (affectsPrayerTimes) {
      await rescheduleAllNotifications();
    }
  }, []);

  const updateLocation = useCallback(async (location: AppSettings['location']) => {
    const prev = settingsRef.current;
    if (!prev) return;

    const coordsChanged =
      Math.abs(prev.location.latitude - location.latitude) > 0.001 ||
      Math.abs(prev.location.longitude - location.longitude) > 0.001;
    const nameOrModeChanged =
      prev.location.name !== location.name || prev.location.manual !== location.manual;

    if (!coordsChanged && !nameOrModeChanged) return;

    const updated = { ...prev, location };
    settingsRef.current = updated;
    setSettings(updated);
    await saveSettings(updated);

    if (coordsChanged) {
      await rescheduleAllNotifications();
    }
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, update, updateLocation }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
