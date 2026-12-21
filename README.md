# Duru Sudoku — Ad-Free Bilingual Android Tablet Edition

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript)
![Platform](https://img.shields.io/badge/Platform-Android%20Tablet%20%7C%20Web-3DDC84?style=flat-square&logo=android)
![Modes](https://img.shields.io/badge/Modes-9x9%20%7C%2012x12%20%7C%2016x16%20%7C%20Samurai-2563EB?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-TR%20%7C%20EN-0284C7?style=flat-square)
![Ads](https://img.shields.io/badge/Ads-Zero%20%2F%20Offline-15803D?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-slate?style=flat-square)

A clean, **100% ad-free and offline** Sudoku app (**Duru Sudoku**) built with **Expo + React Native** for **Android Tablets**, featuring **4 board modes** (**`9×9` Classic**, **`12×12` Large**, **`16×16` Mega**, and **Samurai `5×9×9`**), **3 difficulty levels** (*Kolay / Easy*, *Orta / Medium*, *Zor / Hard*), **Turkish (default) and English** localization, and **2 selectable color palettes** (*Classic* & *Ocean Blue*) across Light and Dark modes.

> **🇹🇷 Türkçe Özet:** Android Tabletler için Expo ve React Native ile geliştirilmiş, **%100 reklamsız ve çevrimdışı** Sudoku uygulaması — `9×9 Klasik`, `12×12 Büyük`, `16×16 Dev` ve `Samuray (5×9×9)` modları, 3 zorluk seviyesi (Kolay, Orta, Zor), Türkçe/İngilizce arayüz ve Klasik / Okyanus Mavisi renk paletleri.

---

## Live Preview

<p align="center">
  <img src="docs/media/demo.gif" alt="Duru Sudoku Tablet App Walkthrough" width="760" />
</p>

### Screenshots

| `9×9` Classic — Tablet Landscape (`Okyanus Mavisi` Light) | `12×12` Large — Ocean Blue Dark (`1–9, A–C`) |
| :---: | :---: |
| ![Duru Sudoku 9x9 Tablet Landscape](docs/media/duru-sudoku-tablet-landscape.png) | ![Duru Sudoku 12x12 Dark](docs/media/v2-tablet-12x12-dark.png) |

| `16×16` Mega — Tablet Landscape (`1–9, A–G`) | Samurai (`21×21` Overlapping 5-Grid) |
| :---: | :---: |
| ![Duru Sudoku 16x16 Tablet](docs/media/v2-tablet-16x16.png) | ![Duru Sudoku Samurai Tablet](docs/media/v2-tablet-samurai.png) |

| `9×9` Classic Dark (`Klasik`) | Tablet Portrait (`Okyanus Mavisi` Light) |
| :---: | :---: |
| ![Tablet Landscape Turkish Classic Dark](docs/media/tablet-landscape-tr-classic-dark.png) | ![Tablet Portrait Ocean Blue Light](docs/media/tablet-portrait-tr-ocean-light.png) |

---

## Key Features

- **4 Board Modes (All with Unique Solutions & 3 Difficulty Levels)**:
  - **`9×9` Classic (*Klasik*)**: `40–44` / `32–35` / `25–28` clues with singles-verified Easy grading.
  - **`12×12` Large (*Büyük*)**: `3×4` boxes using `1–9, A–C` (or `1–12`), `76–84` / `62–70` / `50–58` clues.
  - **`16×16` Mega (*Dev*)**: `4×4` boxes using `1–9, A–G` (or `1–16`), `146–158` / `120–132` / `98–110` clues.
  - **Samurai (*Samuray*)**: `5` overlapping `9×9` grids (`369` active cells sharing 4 corner `3×3` boxes), `185–205` / `150–170` / `120–140` clues.
- **Zero Ads & 100% Offline**: No ad SDKs, no banners, no trackers, and no internet connection required after install.
- **Turkish (Default) & English**: Instant `TR | EN` header toggle + persisted preference in Settings.
- **2 Selectable Color Palettes**:
  - **Classic / *Klasik***: Crisp slate and cobalt high-contrast palette.
  - **Ocean Blue / *Okyanus Mavisi***: Multi-tone sky, cerulean, royal, and midnight-navy blue palette.
  - Both palettes support **System**, **Light**, and **Dark** appearance modes.
- **Tablet-First Adaptive Layout**:
  - Side-by-side board + dynamic number pad (`3×3`, `3×4`, or `4×4`) in tablet landscape and wide split-screen (`width >= 680`).
  - Scroll-safe board & portrait layout so `16×16` and `Samurai` remain comfortably tappable on every screen size.
- **Complete Gameplay Toolkit**:
  - Pencil **Notes** mode (`3×3`, `4×3`, or `4×4` mini-grid) with automatic peer note clearing (`autoClearNotes`).
  - **Undo** history that preserves recorded mistake and hint counters.
  - Smart **Hint** selection, optional **Show Wrong Digits** highlight, pause overlay (auto-pauses on backgrounding), per-mode/per-difficulty statistics, and optional `10+` letter toggle (`A–G` vs `10–16`).
  - Keyboard shortcuts on Web and tablets with hardware keyboards (`1–9`, `A–G`, `Backspace`/`Delete`, arrow keys, `N` for notes, `Cmd/Ctrl+Z` for undo).

---

## Roadmap (`v3.0`)

- **Charitable Donation Button (`$`)**: Add an optional donation link/action supporting **TEMA Vakfı** (Turkish Foundation for Combating Soil Erosion, for Reforestation and the Protection of Natural Habitats) while staying compliant with Google Play store guidelines.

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
    ├── engine/                      # Multi-size (9x9/12x12/16x16) & Samurai generator + move logic
    │   └── __tests__/sudoku.test.mjs
    ├── hooks/                       # useSudokuGame state, timer, persistence hook
    ├── i18n/                        # Turkish (default) & English translations + context
    ├── storage/                     # AsyncStorage persistence for game, settings, and stats
    └── theme/                       # Classic & Ocean Blue light/dark palettes
```

---

## Getting Started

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

`duru-sudoku` · `sudoku` · `samurai-sudoku` · `16x16-sudoku` · `android-tablet` · `expo` · `react-native` · `typescript` · `ad-free` · `offline-first` · `turkish` · `bilingual`

---

## License

MIT — see [LICENSE](LICENSE).
