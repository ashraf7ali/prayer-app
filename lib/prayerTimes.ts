import {
    CalculationMethod,
    CalculationParameters,
    Coordinates,
    HighLatitudeRule,
    Madhab,
    PolarCircleResolution,
    PrayerTimes,
    Qibla,
    SunnahTimes
} from 'adhan';
import { CALCULATION_METHODS, type PrayerName } from './constants';
import type { AppSettings } from './storage';

// ── Types ──────────────────────────────────────────────────────

export interface PrayerTimeEntry {
  name: PrayerName;
  displayName: string; // "Jumu'ah" on Fridays for dhuhr
  start: Date;
  end: Date;
  icon: string;
}

export interface DayPrayerTimes {
  date: Date;
  isFriday: boolean;
  entries: PrayerTimeEntry[];
  qiblaDirection: number; // Degrees from True North
}

// ── Helpers ────────────────────────────────────────────────────

function getCalculationParams(settings: AppSettings, coords: Coordinates): CalculationParameters {
  const match = CALCULATION_METHODS.find((m) => m.key === settings.calculationMethod);
  const params = match ? match.method() : CalculationMethod.MoonsightingCommittee();
  params.madhab = settings.madhab === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;

  // Use AqrabYaum for polar circles (finds closest valid day)
  params.polarCircleResolution = PolarCircleResolution.AqrabYaum;

  switch (settings.highAltitudeRule) {
    case 'auto':
      params.highLatitudeRule = HighLatitudeRule.recommended(coords);
      break;
    case 'seventhOfNight':
      params.highLatitudeRule = HighLatitudeRule.SeventhOfTheNight;
      break;
    case 'twilightAngle':
      params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
      break;
    default:
      params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;
      break;
  }

  return params;
}

const PRAYER_ICON_MAP: Record<PrayerName, string> = {
  fajr: '🌅',
  sunrise: '☀️',
  dhuhr: '🕐',
  asr: '🌤️',
  sunset: '🌇',
  maghrib: '🌆',
  isha: '🌙',
};

// ── Main Function ──────────────────────────────────────────────

export function computePrayerTimes(settings: AppSettings, date?: Date): DayPrayerTimes {
  const d = date ?? new Date();
  const coords = new Coordinates(settings.location.latitude, settings.location.longitude);
  const params = getCalculationParams(settings, coords);
  const pt = new PrayerTimes(coords, d, params);

  const isFriday = d.getDay() === 5;
  const qiblaDirection = Qibla(coords);

  // Get tomorrow's fajr for isha end-time fallback
  const tomorrow = new Date(d);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const ptTomorrow = new PrayerTimes(coords, tomorrow, params);

  // Calculate Isha end time:
  // Use SunnahTimes "middleOfTheNight" as the end of Isha
  // (this is the Islamically correct concept — Isha ends at the middle of the night)
  const sunnah = new SunnahTimes(pt);
  const ishaEnd = sunnah.middleOfTheNight;

  // Build entries with proper start/end times
  const entries: PrayerTimeEntry[] = [
    {
      name: 'fajr',
      displayName: 'Fajr',
      start: pt.fajr,
      end: pt.sunrise, // Fajr ends at Sunrise
      icon: PRAYER_ICON_MAP.fajr,
    },
    {
      name: 'sunrise',
      displayName: 'Sunrise',
      start: pt.sunrise,
      end: pt.dhuhr,
      icon: PRAYER_ICON_MAP.sunrise,
    },
    {
      name: 'dhuhr',
      displayName: isFriday ? "Jumu'ah" : 'Dhuhr',
      start: pt.dhuhr,
      end: pt.asr,
      icon: PRAYER_ICON_MAP.dhuhr,
    },
    {
      name: 'asr',
      displayName: 'Asr',
      start: pt.asr,
      end: pt.sunset,
      icon: PRAYER_ICON_MAP.asr,
    },
    {
      name: 'sunset',
      displayName: 'Sunset',
      start: pt.sunset,
      end: pt.maghrib,
      icon: PRAYER_ICON_MAP.sunset,
    },
    {
      name: 'maghrib',
      displayName: 'Maghrib',
      start: pt.maghrib,
      end: pt.isha,
      icon: PRAYER_ICON_MAP.maghrib,
    },
    {
      name: 'isha',
      displayName: 'Isha',
      start: pt.isha,
      end: ishaEnd, // Isha ends at middle of the night, NOT at next Fajr
      icon: PRAYER_ICON_MAP.isha,
    },
  ];

  return { date: d, isFriday, entries, qiblaDirection };
}

// ── Time Formatting ────────────────────────────────────────────

export function formatTime(date: Date, format: '12h' | '24h'): string {
  if (format === '24h') {
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

// ── Current / Next Prayer ──────────────────────────────────────

export function getCurrentPrayer(entries: PrayerTimeEntry[]): PrayerTimeEntry | null {
  const now = new Date();
  for (let i = entries.length - 1; i >= 0; i--) {
    if (now >= entries[i].start && now < entries[i].end) {
      return entries[i];
    }
  }
  return null;
}

export function getNextPrayer(entries: PrayerTimeEntry[]): PrayerTimeEntry | null {
  const now = new Date();
  for (const entry of entries) {
    if (entry.start > now) {
      return entry;
    }
  }
  return null;
}

export function getTimeUntil(target: Date): { hours: number; minutes: number; seconds: number } {
  const now = new Date();
  const diff = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}
