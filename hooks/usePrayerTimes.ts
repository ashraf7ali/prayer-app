import { computePrayerTimes, type DayPrayerTimes } from '@/lib/prayerTimes';
import type { AppSettings } from '@/lib/storage';
import { useEffect, useState } from 'react';

export function usePrayerTimes(settings: AppSettings | null) {
  const [prayerTimes, setPrayerTimes] = useState<DayPrayerTimes | null>(null);

  useEffect(() => {
    if (!settings) return;

    const compute = () => {
      const result = computePrayerTimes(settings);
      setPrayerTimes(result);
    };

    compute();

    // Recompute every 60 seconds (for countdown accuracy and midnight rollover)
    const interval = setInterval(compute, 60_000);
    return () => clearInterval(interval);
  }, [settings]);

  return prayerTimes;
}
