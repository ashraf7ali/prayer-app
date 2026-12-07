import { CalculationMethod } from 'adhan';

export const PRAYER_NAMES = ['fajr', 'sunrise', 'dhuhr', 'asr', 'sunset', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYER_NAMES)[number];

// Prayers that can have notifications (not sunrise/sunset)
export const NOTIFIABLE_PRAYERS: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_DISPLAY_NAMES: Record<PrayerName, string> = {
  fajr: 'Fajr',
  sunrise: 'Sunrise',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  sunset: 'Sunset',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

export type IconFamily = 'Feather' | 'Ionicons';
export interface PrayerIconDef {
  family: IconFamily;
  name: string;
}

export const PRAYER_ICONS: Record<PrayerName, PrayerIconDef> = {
  fajr: { family: 'Feather', name: 'sunrise' },
  sunrise: { family: 'Feather', name: 'sun' },
  dhuhr: { family: 'Ionicons', name: 'sunny-outline' },
  asr: { family: 'Feather', name: 'cloud' },
  sunset: { family: 'Feather', name: 'sunset' },
  maghrib: { family: 'Ionicons', name: 'partly-sunny-outline' },
  isha: { family: 'Feather', name: 'moon' },
};

export const CALCULATION_METHODS: { key: string; label: string; details: string; region: string; method: () => any }[] = [
  { key: 'MoonsightingCommittee', label: 'Moonsighting Committee', details: 'Fajr 18° / Isha 18° (+ Seasonal offsets)', region: 'North America / UK', method: () => CalculationMethod.MoonsightingCommittee() },
  { key: 'ISNA', label: 'ISNA', details: 'Fajr 15° / Isha 15°', region: 'North America', method: () => CalculationMethod.NorthAmerica() },
  { key: 'MWL', label: 'Muslim World League', details: 'Fajr 18° / Isha 17°', region: 'Europe, Far East, parts of US', method: () => CalculationMethod.MuslimWorldLeague() },
  { key: 'Egyptian', label: 'Egyptian General Auth.', details: 'Fajr 19.5° / Isha 17.5°', region: 'Africa, Syria, Iraq', method: () => CalculationMethod.Egyptian() },
  { key: 'Karachi', label: 'UIS Karachi', details: 'Fajr 18° / Isha 18°', region: 'Pakistan, Bangaladesh, India', method: () => CalculationMethod.Karachi() },
  { key: 'UmmAlQura', label: 'Umm Al-Qura', details: 'Fajr 18.5° / Isha +90min', region: 'Saudi Arabia', method: () => CalculationMethod.UmmAlQura() },
  { key: 'Dubai', label: 'Dubai', details: 'Fajr 18.2° / Isha 18.2° (+ offsets)', region: 'UAE', method: () => CalculationMethod.Dubai() },
  { key: 'Qatar', label: 'Qatar', details: 'Fajr 18° / Isha +90min', region: 'Qatar', method: () => CalculationMethod.Qatar() },
  { key: 'Kuwait', label: 'Kuwait', details: 'Fajr 18° / Isha 17.5°', region: 'Kuwait', method: () => CalculationMethod.Kuwait() },
  { key: 'Singapore', label: 'Singapore', details: 'Fajr 20° / Isha 18°', region: 'Singapore, Malaysia, Indonesia', method: () => CalculationMethod.Singapore() },
  { key: 'Tehran', label: 'Tehran', details: 'Fajr 17.7° / Isha 14°', region: 'Iran', method: () => CalculationMethod.Tehran() },
  { key: 'Turkey', label: 'Turkey (Diyanet)', details: 'Approximated Diyanet', region: 'Turkey', method: () => CalculationMethod.Turkey() },
];

export const DAYS_OF_WEEK = [
  { key: 1, short: 'M', label: 'Monday' },
  { key: 2, short: 'T', label: 'Tuesday' },
  { key: 3, short: 'W', label: 'Wednesday' },
  { key: 4, short: 'T', label: 'Thursday' },
  { key: 5, short: 'F', label: 'Friday' },
  { key: 6, short: 'S', label: 'Saturday' },
  { key: 7, short: 'S', label: 'Sunday' },
];

export const DEFAULT_LOCATION = {
  latitude: 43.65,
  longitude: -79.38,
  name: 'Toronto, ON',
  manual: false,
};
