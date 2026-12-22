# QE Test Strategy & Release Verification Plan

This document defines the automated and manual verification gates for **Duru Sudoku** to prevent native Android layout and rendering regressions from passing release readiness.

---

## 1. Automated Verification Gates (`npm run typecheck && npm run lint && npm test`)

1. **TypeScript & Lint**
   - `npx tsc --noEmit` (strict mode, zero errors)
   - `npx expo lint` (ESLint + React Hooks / Expo rules, zero errors/warnings)
   - `npx expo-doctor` (20/20 dependency & config health checks)

2. **Engine, Localization & Storage Suite (`npm run test:engine`)**
   - Valid solved boards and unique-solution puzzle generation across `classic9`, `grid12`, `grid16`, and `samurai` (`easy`, `medium`, `hard`).
   - Conflict detection, `formatSymbol` (`A–G` vs numeric), Samurai overlap peers & `41`-per-digit totals, and `undo` preserving `mistakes` & `hintsUsed`.
   - Deep TR/EN translation key parity & non-empty string checks.
   - `AsyncStorage` schema validation & `v1 → v2` migration tests (`parseSavedGame`, `parseSettings`, `parseStats`, `parseLegacyStats`).

3. **React Native Component & Layout Regression Suite (`npm run test:ui` — `jest-expo` + `@testing-library/react-native`)**
   - **Number Pad Fit & Completeness**: Verifies all digits (`1–9`, `1–9/A–C`, `1–9/A–G`) render in portrait tablet (`containerWidth: 625`), split-screen (`containerWidth: 360`), and landscape layouts using wrapped percentage widths whose row sum stays `<= 100%` (prevents Yoga `flex: 1` row overflow on Android).
   - **Android-Safe Integer Borders**: Traverses rendered `<SudokuBoard>` nodes across all 4 modes and fails if any border width is fractional (e.g., `0.75`, `1.5`, `1.75`)—enforcing uniform `1px` cell lines + continuous `2px` box-divider overlays.

---

## 2. Mandatory Pre-Release Native Android Tablet Smoke Checklist

Web preview (`react-native-web`) uses CSS Flexbox and browser borders, which **cannot** catch Android Yoga or sub-pixel `ReactViewBackgroundDrawable` rendering bugs. Every release candidate must pass on a physical Android Tablet or Android Emulator before Google Play rollout:

| Scenario | Portrait | Landscape | Split-Screen | Pass Criteria |
| :--- | :---: | :---: | :---: | :--- |
| **Grid & Box Lines (`9×9`, `12×12`, `16×16`, `Samurai`)** | [ ] | [ ] | [ ] | All inner `1px` lines visible; all `2px` box dividers continuous with zero broken segments. |
| **Number Pad (`1–9`, `A–C`, `A–G`)** | [ ] | [ ] | [ ] | All buttons visible, tappable, aligned within board/container width, zero horizontal clipping. |
| **Palettes (`Classic` & `Ocean Blue` × Light/Dark)** | [ ] | [ ] | [ ] | High-contrast borders, digits, selection ring, and error highlights. |
| **Scrolling (`16×16` & `Samurai` nested scroll)** | [ ] | [ ] | [ ] | Both horizontal and vertical board panning work smoothly inside portrait screen. |
| **Language & Persistence (`TR` / `EN`)** | [ ] | [ ] | [ ] | Instant switch, correct Turkish defaults, and state/stats persist across app restart. |
