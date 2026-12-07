import Colors, { accentPalettes, type AccentName } from '@/constants/Colors';
import { useLocation } from '@/hooks/useLocation';
import { useSettings } from '@/hooks/useSettings';
import { CALCULATION_METHODS } from '@/lib/constants';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  useColorScheme as useDeviceColorScheme,
  View,
} from 'react-native';

const ACCENT_OPTIONS: { key: AccentName; label: string }[] = [
  { key: 'tealMosque', label: 'Teal Mosque' },
  { key: 'midnightBlue', label: 'Midnight Blue' },
  { key: 'desertSand', label: 'Desert Sand' },
];

const THEME_OPTIONS: { key: 'light' | 'dark' | 'system'; label: string; icon: string }[] = [
  { key: 'light', label: 'Light', icon: 'sunny' },
  { key: 'dark', label: 'Dark', icon: 'moon' },
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
];

export default function SettingsScreen() {
  const { settings, loading, update } = useSettings();
  const { location } = useLocation(settings?.location?.manual ?? false);

  // Always prefer live geocoded name; fall back to cached settings name
  const displayLocationName =
    (!settings?.location?.manual && location?.name)
      ? location.name
      : settings?.location?.name ?? 'Locating…';
  const deviceScheme = useDeviceColorScheme();

  const resolvedTheme =
    settings?.theme === 'system'
      ? deviceScheme ?? 'dark'
      : settings?.theme ?? 'dark';
  const isDark = resolvedTheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;
  
  const accentKey = settings?.accentColor ?? 'tealMosque';
  const accent = accentPalettes[accentKey as keyof typeof accentPalettes] ?? accentPalettes.tealMosque;
  const GoldAccent = '#D4A843';

  const [calcOpen, setCalcOpen] = useState(false);

  if (loading || !settings) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={accent.primary} />
      </View>
    );
  }

  const selectedMethod = CALCULATION_METHODS.find((m) => m.key === settings.calculationMethod);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.header, { backgroundColor: accent.primary }]}>
          <Text style={[styles.headerDecorative, { color: GoldAccent }]}>✧ ✦ ✧ ✦ ✧</Text>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSub}>Preferences and Calculation Rules</Text>
        </View>

        {/* ── Calculation Method ── */}
        <SectionHeader title="Prayer Calculation" colors={colors} />
        <View style={[styles.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.row} onPress={() => setCalcOpen(!calcOpen)}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>Method</Text>
              <Text style={[styles.methodDesc, { color: colors.textSecondary }]}>
                {selectedMethod?.details}
              </Text>
              <Text style={[styles.methodSub, { color: accent.primary }]}>
                Recommended for: {selectedMethod?.region}
              </Text>
            </View>
            <Text style={[styles.rowValue, { color: GoldAccent, fontSize: 18 }]}>▾</Text>
          </TouchableOpacity>
          {calcOpen && (
            <View style={styles.dropdownList}>
              {CALCULATION_METHODS.map((m) => (
                <TouchableOpacity
                  key={m.key}
                  style={[
                    styles.dropdownItem,
                    {
                      backgroundColor:
                        settings.calculationMethod === m.key ? GoldAccent + '20' : 'transparent',
                      borderColor: settings.calculationMethod === m.key ? GoldAccent : 'transparent',
                      borderWidth: 1,
                    },
                  ]}
                  onPress={() => {
                    update({ calculationMethod: m.key });
                    setCalcOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownText,
                      { color: settings.calculationMethod === m.key ? GoldAccent : colors.text },
                    ]}
                  >
                    {m.label}
                  </Text>
                  <Text style={[styles.dropdownSubText, { color: colors.textSecondary }]}>
                    {m.details}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Divider colors={colors} />

          {/* Madhab */}
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Asr Calculation (Madhab)</Text>
          </View>
          <View style={styles.segmentRow}>
            {(['Shafi', 'Hanafi'] as const).map((m) => (
              <TouchableOpacity
                key={m}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: settings.madhab === m ? accent.primary : colors.surface,
                    borderColor: settings.madhab === m ? accent.primary : colors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => update({ madhab: m })}
              >
                <Text style={[styles.segmentText, { color: settings.madhab === m ? '#fff' : colors.text }]}>
                  {m === 'Shafi' ? "Shafi'i/Maliki/Hanbali" : 'Hanafi'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Divider colors={colors} />

          {/* High altitude */}
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>High Latitude Rule</Text>
          </View>
          <View style={styles.segmentRowWrap}>
            {([
              { key: 'auto', label: 'Auto (Recommended)' },
              { key: 'middleOfNight', label: 'Middle of Night' },
              { key: 'seventhOfNight', label: 'Seventh of Night' },
              { key: 'twilightAngle', label: 'Twilight Angle' },
            ] as const).map((r) => (
              <TouchableOpacity
                key={r.key}
                style={[
                  styles.segmentBtnHalf,
                  {
                    backgroundColor:
                      settings.highAltitudeRule === r.key ? accent.primary : colors.surface,
                    borderColor: settings.highAltitudeRule === r.key ? accent.primary : colors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => update({ highAltitudeRule: r.key })}
              >
                <Text
                  style={[
                    styles.segmentTextSm,
                    { color: settings.highAltitudeRule === r.key ? '#fff' : colors.text },
                  ]}
                >
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Location ── */}
        <SectionHeader title="Location" colors={colors} />
        <View style={[styles.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Use Device GPS</Text>
            <Switch
              value={!settings.location.manual}
              onValueChange={(v) =>
                update({ location: { ...settings.location, manual: !v } })
              }
              trackColor={{ false: colors.border, true: GoldAccent + '80' }}
              thumbColor={!settings.location.manual ? GoldAccent : colors.textSecondary}
            />
          </View>
          <View style={styles.locationInfo}>
            <Ionicons name="location-sharp" size={18} color={accent.primary} />
            <Text style={[styles.locationName, { color: colors.text }]}>
              {displayLocationName}
            </Text>
          </View>
        </View>

        {/* ── Display ── */}
        <SectionHeader title="Display" colors={colors} />
        <View style={[styles.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>

          {/* Time format */}
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Time Format</Text>
          </View>
          <View style={styles.segmentRow}>
            {(['12h', '24h'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: settings.timeFormat === f ? accent.primary : colors.surface,
                    borderColor: settings.timeFormat === f ? accent.primary : colors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => update({ timeFormat: f })}
              >
                <Text style={[styles.segmentText, { color: settings.timeFormat === f ? '#fff' : colors.text }]}>
                  {f === '12h' ? '12 Hour' : '24 Hour'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Divider colors={colors} />

          {/* Theme */}
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Theme</Text>
          </View>
          <View style={styles.segmentRow}>
            {THEME_OPTIONS.map((t) => (
              <TouchableOpacity
                key={t.key}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: settings.theme === t.key ? accent.primary : colors.surface,
                    borderColor: settings.theme === t.key ? accent.primary : colors.border,
                    borderWidth: 1,
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6
                  },
                ]}
                onPress={() => update({ theme: t.key })}
              >
                <Ionicons name={t.icon as any} size={16} color={settings.theme === t.key ? '#fff' : colors.text} />
                <Text style={[styles.segmentText, { color: settings.theme === t.key ? '#fff' : colors.text }]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Divider colors={colors} />

          {/* Accent Color */}
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Islamic Aesthetic Palette</Text>
          </View>
          <View style={styles.accentRow}>
            {ACCENT_OPTIONS.map((a) => {
              const pal = accentPalettes[a.key];
              const selected = settings.accentColor === a.key;
              return (
                <TouchableOpacity
                  key={a.key}
                  style={[
                    styles.accentBtn,
                    {
                      backgroundColor: pal.primary,
                      borderWidth: selected ? 3 : 0,
                      borderColor: selected ? GoldAccent : 'transparent',
                    },
                  ]}
                  onPress={() => update({ accentColor: a.key })}
                >
                  <Text style={[styles.accentLabel, { color: selected ? GoldAccent : '#fff' }]}>{a.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

// ── Helpers ──

function SectionHeader({ title, colors }: { title: string; colors: any }) {
  return (
    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>{title}</Text>
  );
}

function Divider({ colors }: { colors: any }) {
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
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
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 8,
    marginHorizontal: 20,
  },
  card: {
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  rowLabel: { fontSize: 16, fontWeight: '700' },
  rowValue: { fontSize: 14, fontWeight: '500' },
  methodDesc: { fontSize: 13, marginTop: 4 },
  methodSub: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  divider: { height: 1, marginVertical: 16 },
  segmentRow: { flexDirection: 'row', gap: 10, marginTop: 12, marginBottom: 4 },
  segmentRowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12, marginBottom: 4 },
  segmentBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, flex: 1 },
  segmentBtnHalf: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, width: '48%' },
  segmentText: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  segmentTextSm: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  dropdownList: { marginTop: 12, gap: 4 },
  dropdownItem: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12 },
  dropdownText: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  dropdownSubText: { fontSize: 12 },
  locationInfo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  locationName: { fontSize: 15, fontWeight: '600' },
  accentRow: { flexDirection: 'row', gap: 12, marginTop: 12, marginBottom: 4 },
  accentBtn: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accentLabel: { fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
