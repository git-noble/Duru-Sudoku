# Changelog

All notable changes to this project will be documented in this file.

## [v1.0.0] - 2026-12-21

### Added
- **Duru Sudoku Branding & Package ID**: Named **Duru Sudoku** with deep-link scheme `durusudoku` and Android package `com.durusudoku.app`.
- **Core Sudoku Engine**: 9×9 board generator with MRV uniqueness verification and logic-based grading for 3 difficulty levels (`Easy / Kolay`, `Medium / Orta`, `Hard / Zor`).
- **Bilingual Support (Turkish Default & English)**: Automatic Turkish (`tr`) default on fresh launch, instant `TR | EN` header switcher, localized TalkBack cell labels, and persisted preference.
- **Two Selectable Color Palettes**: **Classic (*Klasik*)** and **Ocean Blue (*Okyanus Mavisi*)**, each supporting **System**, **Light**, and **Dark** appearance modes.
- **Android Tablet-First UI**: Adaptive side-by-side landscape layout, portrait and split-screen safe scrolling, large touch targets, and keyboard shortcuts on Web / hardware keyboards.
- **Ad-Free & Offline Gameplay Toolkit**: Notes mode with automatic peer note clearing, Undo preserving mistake/hint counters, Smart Hints, Pause overlay, local auto-save, and per-difficulty statistics.
- **EAS Build & Play Store Readiness**: Configured `eas.json` for both sideloadable `.apk` (`preview`) and Google Play `.aab` (`production`), plus [docs/GOOGLE_PLAY_RELEASE.md](docs/GOOGLE_PLAY_RELEASE.md).
- **Automated Tests & Quality Gates**: TypeScript strict checking, ESLint (`expo lint`), `expo-doctor`, and 6 Node test suites covering puzzle generation, conflict detection, move/undo logic, palettes, and deep TR/EN translation parity.
