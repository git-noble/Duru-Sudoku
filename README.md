# Duru Sudoku — Ad-Free Bilingual Android Tablet Edition

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript)
![Platform](https://img.shields.io/badge/Platform-Android%20Tablet%20%7C%20Web-3DDC84?style=flat-square&logo=android)
![Languages](https://img.shields.io/badge/Languages-TR%20%7C%20EN-0284C7?style=flat-square)
![Ads](https://img.shields.io/badge/Ads-Zero%20%2F%20Offline-15803D?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-slate?style=flat-square)

A clean, **100% ad-free and offline** Sudoku app (**Duru Sudoku**) built with **Expo + React Native** for **Android Tablets**, featuring **3 logic-graded difficulty levels** (*Kolay / Easy*, *Orta / Medium*, *Zor / Hard*), **Turkish (default) and English** localization, and **2 selectable color palettes** (*Classic* & *Ocean Blue*) across Light and Dark modes.

---

## Live Preview

<p align="center">
  <img src="docs/media/demo.gif" alt="Sudoku Tablet App Walkthrough" width="760" />
</p>

### Screenshots

| Duru Sudoku — Tablet Landscape (`Okyanus Mavisi` Light) | Tablet Landscape — Turkish (`Klasik` Dark) |
| :---: | :---: |
| ![Duru Sudoku Tablet Landscape](docs/media/duru-sudoku-tablet-landscape.png) | ![Tablet Landscape Turkish Classic Dark](docs/media/tablet-landscape-tr-classic-dark.png) |

| Tablet Landscape — English (`Ocean Blue` Dark) | Difficulty Selector (`Kolay / Orta / Zor`) |
| :---: | :---: |
| ![Tablet Landscape English Ocean Dark](docs/media/tablet-landscape-en-ocean-dark.png) | ![Difficulty Selector Modal](docs/media/tablet-landscape-tr-difficulty-modal.png) |

| Tablet Portrait — Turkish (`Okyanus Mavisi` Light) |
| :---: |
| ![Tablet Portrait Ocean Blue Light](docs/media/tablet-portrait-tr-ocean-light.png) |

---

## Key Features

- **3 Difficulty Levels with Unique Solutions**:
  - **Easy / *Kolay*** (`40–44` clues) — verified solvable using Naked & Hidden Singles.
  - **Medium / *Orta*** (`32–35` clues) — requires deduction beyond naked singles alone.
  - **Hard / *Zor*** (`25–28` clues) — requires deeper logical deduction beyond singles.
- **Zero Ads & 100% Offline**: No ad SDKs, no banners, no trackers, and no internet connection required after install.
- **Turkish (Default) & English**: Instant `TR | EN` header toggle + persisted preference in Settings.
- **2 Selectable Color Palettes**:
  - **Classic / *Klasik***: Crisp slate and cobalt high-contrast palette.
  - **Ocean Blue / *Okyanus Mavisi***: Multi-tone sky, cerulean, royal, and midnight-navy blue palette.
  - Both palettes support **System**, **Light**, and **Dark** appearance modes.
- **Tablet-First Adaptive Layout**:
  - Side-by-side board + 3×3 number pad in tablet landscape and wide split-screen (`width >= 680`).
  - Scroll-safe stacked layout in portrait and compact split-screen windows.
- **Complete Gameplay Toolkit**:
  - Pencil **Notes** mode with automatic peer note clearing (`autoClearNotes`).
  - **Undo** history that preserves recorded mistake and hint counters.
  - Smart **Hint** selection, optional **Show Wrong Digits** highlight, pause overlay (auto-pauses on backgrounding), per-level statistics (won count, best time, streak), and optional touch haptics.
  - Keyboard shortcuts on Web and tablets with hardware keyboards (`1–9`, `Backspace`/`Delete`, arrow keys, `N` for notes, `Cmd/Ctrl+Z` for undo).

---

## Project Structure

```text
├── app.json                         # Expo config (orientation: default, package: com.durusudoku.app)
├── eas.json                         # EAS Build profiles (preview APK, production AAB)
├── docs/
│   ├── GOOGLE_PLAY_RELEASE.md       # Step-by-step Expo + Google Play Store upload guide
│   └── media/                       # Tablet screenshots and animated demo GIF
└── src/
    ├── app/                         # Expo Router screens (_layout.tsx, index.tsx)
    ├── components/                  # SudokuBoard, ControlPanel, Modals
    ├── engine/                      # Puzzle generator, singles grader, pure move/undo logic
    │   └── __tests__/sudoku.test.mjs
    ├── hooks/                       # useSudokuGame state, timer, persistence hook
    ├── i18n/                        # Turkish (default) & English translations + context
    ├── storage/                     # AsyncStorage persistence for game, settings, and stats
    └── theme/                       # Classic & Ocean Blue light/dark palettes
```

---

## Getting Started

### Prerequisites

- Node.js 20+ (tested on Node `v26.15.0`)
- npm

### Run Locally

```bash
npm install
npx expo start
```

- **Android Tablet (Expo Go)**: Install **Expo Go** from Google Play, connect to the same Wi-Fi, and scan the QR code printed by `npx expo start`.
- **Web Preview**: Press `w` in the Expo CLI (or run `npx expo start --web`).

### Quality Checks & Tests

```bash
npm run typecheck    # npx tsc --noEmit
npm run lint         # npx expo lint
npm test             # node --test src/engine/__tests__/sudoku.test.mjs
npx expo-doctor      # Verify SDK 58 dependency compatibility
```

---

## Exporting & Publishing for Android

- **Direct Android Tablet `.apk` (Sideload)**:
  ```bash
  npx eas-cli@latest login
  npx eas-cli@latest init
  npx eas-cli@latest build -p android --profile preview
  ```
- **Google Play Store (`.aab` + Automated Submission)**:
  See the complete walkthrough in [docs/GOOGLE_PLAY_RELEASE.md](docs/GOOGLE_PLAY_RELEASE.md).

---

## Recommended GitHub Repository Topics (Tags)

`duru-sudoku` · `sudoku` · `android-tablet` · `expo` · `react-native` · `typescript` · `ad-free` · `offline-first` · `turkish` · `bilingual` · `expo-router`

---

## License

MIT — see [LICENSE](LICENSE).
