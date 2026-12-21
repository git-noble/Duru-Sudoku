# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased / v3.0.0 Planned]

### Planned
- **TEMA Foundation (`TEMA Vakfı`) Donation Button (`$`)**: Add an optional charitable donation button/section in Settings & About to support **TEMA Vakfı** reforestation and environmental protection efforts (compliant with Google Play policies).

## [v2.0.0] - 2026-12-21

### Added
- **12×12 Large Sudoku (`grid12`)**: `3×4` boxes using `1–9, A–C` (or `1–12`), `4×3` cell notes mini-grid, and `3×4` tablet side pad.
- **16×16 Mega Sudoku (`grid16`)**: `4×4` boxes using `1–9, A–G` (or `1–16`), `4×4` cell notes mini-grid, and `4×4` tablet side pad.
- **Samurai Sudoku (`samurai`)**: `5` overlapping `9×9` grids (`21×21` bounds, `369` active cells, `4` shared corner `3×3` boxes) with cross-grid peer highlighting and accurate `41`-per-digit remaining counters.
- **Symbol Display Toggle**: Added `Use Letters for 10+ (A–G)` (`10+ İçin Harf Kullan`) setting so players can switch between `A–G` and `10–16` in `12×12` and `16×16`.
- **Per-Mode Statistics & Migration**: `gameStorage` now tracks statistics per board mode (`classic9`, `grid12`, `grid16`, `samurai`) and migrates `v1` saved games & stats seamlessly.
- **Scroll-Safe Giant Grids**: Automatic 2D scroll fallback for `16×16` and `Samurai` on smaller/split-screen viewports, plus `A–G` keyboard input on Web/hardware keyboards.

### Changed
- **Fast Multi-Size Generator**: Unbiased band/stack/symbol seed generation + bounded MRV uniqueness solver generates all 12 `(mode × difficulty)` combinations in ~18ms average per puzzle.

## [v1.0.0] - 2026-12-21

### Added
- **Duru Sudoku Branding & Package ID**: Named **Duru Sudoku** with deep-link scheme `durusudoku` and Android package `com.durusudoku.app`.
- **Core Sudoku Engine**: 9×9 board generator with MRV uniqueness verification and logic-based grading for 3 difficulty levels (`Easy / Kolay`, `Medium / Orta`, `Hard / Zor`).
- **Bilingual Support (Turkish Default & English)**: Automatic Turkish (`tr`) default on fresh launch, instant `TR | EN` header switcher, localized TalkBack cell labels, and persisted preference.
- **Two Selectable Color Palettes**: **Classic (*Klasik*)** and **Ocean Blue (*Okyanus Mavisi*)**, each supporting **System**, **Light**, and **Dark** appearance modes.
- **Android Tablet-First UI**: Adaptive side-by-side landscape layout, portrait and split-screen safe scrolling, large touch targets, and keyboard shortcuts on Web / hardware keyboards.
- **Ad-Free & Offline Gameplay Toolkit**: Notes mode with automatic peer note clearing, Undo preserving mistake/hint counters, Smart Hints, Pause overlay, local auto-save, and per-difficulty statistics.
- **EAS Build & Play Store Readiness**: Configured `eas.json` for both sideloadable `.apk` (`preview`) and Google Play `.aab` (`production`), plus [docs/GOOGLE_PLAY_RELEASE.md](docs/GOOGLE_PLAY_RELEASE.md).
- **Automated Tests & Quality Gates**: TypeScript strict checking, ESLint (`expo lint`), `expo-doctor`, and Node test suites.
