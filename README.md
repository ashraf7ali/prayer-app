# PrayerApp

An Islamic prayer times, Qibla compass, and Adhan notification mobile app built with **Expo** and **React Native**.

## Screenshots

| Home (Prayer Times) | Qibla Compass | Adhan Alerts | Settings |
| :---: | :---: | :---: | :---: |
| ![Home](screenshots/home.png) | ![Qibla](screenshots/qibla.png) | ![Alerts](screenshots/alerts.png) | ![Settings](screenshots/settings.png) |

## Features

- **Accurate Prayer Times** — Calculates daily Fajr, Sunrise, Dhuhr/Jumu'ah, Asr, Sunset, Maghrib, and Isha times using the [`adhan`](https://github.com/batoulapps/adhan-js) library with 12 supported calculation methods (Moonsighting Committee, ISNA, Muslim World League, Egyptian, Karachi, Umm Al-Qura, Dubai, Qatar, Kuwait, Singapore, Tehran, Turkey).
- **Automatic & Manual Location** — Uses GPS (`expo-location`) for local prayer times and Qibla direction, with fallback and manual location support.
- **Qibla Compass** — Live compass powered by device magnetometer sensors (`expo-sensors`) pointing toward the Kaaba.
- **Customizable Adhan Alerts** — Enable/disable alerts per prayer, choose active days of the week, adjust notification volume with live Adhan audio preview (`expo-av`), and schedule exact alarms (`expo-notifications`).
- **Theming & Accent Colors** — Light, Dark, and System theme modes plus customizable accent color palettes synced across the entire app via React Context.

## Tech Stack

- **Framework:** React Native `0.83` + Expo SDK `55` + Expo Router
- **Language:** TypeScript
- **Prayer Calculation:** `adhan`
- **Native Modules:** `expo-location`, `expo-sensors`, `expo-notifications`, `expo-av`, `@react-native-async-storage/async-storage`

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS)
- [Expo CLI](https://docs.expo.dev/) (`npx expo`)
- Android Studio / Xcode (for emulators or native builds), or the **Expo Go** app for quick UI testing

### Installation

```bash
git clone https://github.com/ashraf7ali/prayer-app.git
cd prayer-app
npm install
```

### Running the App

```bash
# Start Expo development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web
```

> **Note on Expo Go vs. Development Builds:**
> Custom Adhan notifications (`expo-notifications`) and live Adhan audio preview (`expo-av`) require native modules and will only run in a **development build** (not Expo Go). The app safely guards these modules so all other screens work normally in Expo Go.

### Building with EAS

Development, preview, and production profiles are configured in `eas.json`:

```bash
eas build --profile development --platform android
```

### Adhan Audio

Custom Adhan notification audio is configured at `assets/audio/adhan_ahmad_al_misry.mp3` (referenced in `app.json`). Replace this file with your desired `.mp3` audio before creating a native build.

## Project Structure

```text
PrayerApp/
├── app/
│   ├── _layout.tsx               # Root layout with SettingsProvider
│   └── (tabs)/
│       ├── _layout.tsx           # Bottom tab navigation
│       ├── index.tsx             # Home screen (daily prayer times)
│       ├── qibla.tsx             # Qibla compass screen
│       ├── notifications.tsx     # Adhan alerts, day picker & volume preview
│       └── settings.tsx          # Calculation method, theme & location settings
├── assets/
│   ├── audio/                    # Adhan notification audio
│   └── images/                   # App icons and splash screen
├── components/
│   ├── PermissionBanner.tsx      # Permission prompt with link to OS settings
│   └── QiblaCompass.tsx          # Animated Qibla compass UI
├── constants/
│   └── Colors.ts                 # Theme colors and accent palettes
├── hooks/
│   ├── SettingsContext.tsx       # Global settings & theme context
│   ├── useLocation.ts            # GPS location & permission state
│   ├── usePrayerTimes.ts         # Daily prayer times calculation hook
│   └── useSettings.ts            # Settings hook facade
├── lib/
│   ├── constants.ts              # Prayer metadata & calculation methods
│   ├── notifications.ts          # Safe notification API wrapper (Expo Go compatible)
│   ├── notificationsImpl.ts      # Native notification scheduling implementation
│   ├── prayerTimes.ts            # Prayer time computation helpers
│   └── storage.ts                # AsyncStorage persistence
└── screenshots/                  # App UI screenshots
```
