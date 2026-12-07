import type { LocationSettings } from '@/lib/storage';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function useLocation(manual: boolean) {
  const [location, setLocation] = useState<LocationSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!manual);

  const fetchLocation = async (cancelled?: { current: boolean }) => {
    try {
      console.log('[useLocation] Requesting permission...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      console.log('[useLocation] Permission status:', status);

      if (status !== 'granted') {
        console.log('[useLocation] Permission DENIED');
        setError('Location permission denied');
        setLoading(false);
        return;
      }

      // Permission granted — clear any previous error
      setError(null);

      console.log('[useLocation] Getting GPS position...');
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (cancelled?.current) return;
      console.log('[useLocation] Got coords:', pos.coords.latitude, pos.coords.longitude);

      // Reverse geocode to get city name
      let name = `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`;
      try {
        console.log('[useLocation] Reverse geocoding...');
        const [geo] = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        console.log('[useLocation] Raw geo result:', JSON.stringify(geo));

        if (geo) {
          const friendly =
            [geo.city, geo.region].filter(Boolean).join(', ') ||
            [geo.city, geo.country].filter(Boolean).join(', ') ||
            [geo.region, geo.country].filter(Boolean).join(', ') ||
            geo.city || geo.region || geo.country;
          console.log('[useLocation] Friendly name:', friendly);
          if (friendly) name = friendly;
        }
      } catch (geoErr) {
        console.log('[useLocation] Reverse geocode FAILED:', geoErr);
      }

      console.log('[useLocation] Final location name:', name);
      setLocation({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        name,
        manual: false,
      });
      setLoading(false);
    } catch (e: any) {
      console.log('[useLocation] FATAL ERROR:', e.message);
      if (!cancelled?.current) {
        setError(e.message || 'Failed to get location');
        setLoading(false);
      }
    }
  };

  // Initial permission request + location fetch
  useEffect(() => {
    if (manual) return;

    const cancelled = { current: false };
    fetchLocation(cancelled);

    return () => {
      cancelled.current = true;
    };
  }, [manual]);

  // Re-check permission when user returns from settings
  useEffect(() => {
    if (manual) return;

    const sub = AppState.addEventListener('change', async (state) => {
      if (state === 'active' && error) {
        // Re-check: if permission was granted in settings, clear error + fetch
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status === 'granted') {
          setError(null);
          fetchLocation();
        }
      }
    });
    return () => sub.remove();
  }, [manual, error]);

  return { location, error, loading };
}
