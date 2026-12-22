---
name: bug-post-mortem
description: >-
  Project copy of the Bug Post-Mortem & Cross-Codebase Sweep workflow. Activate
  whenever a bug or UI defect is reported to sweep all board modes (9x9, 12x12,
  16x16, Samurai), orientations, and Android native rendering paths.
---

# Bug Post-Mortem & Cross-Codebase Sweep

Follow this runbook whenever a bug, visual glitch, or regression is reported:

1. **Root Cause & Platform Gap**: Inspect the failing evidence (screenshot/logs) and identify whether Web (`react-native-web`) masked an Android/iOS native Yoga/Skia issue.
2. **Whole-Codebase Sweep**: Audit **all** sibling modes (`9×9`, `12×12`, `16×16`, `Samurai`), both orientations (portrait & landscape), split-screen (`360dp` / `288dp` side pane), all color palettes (`classic`, `ocean` × light/dark), and modals (`Modals.tsx`).
3. **QE Post-Mortem**: Document why earlier checks missed the defect and update [docs/QE_TEST_PLAN.md](../../docs/QE_TEST_PLAN.md).
4. **Generalized Regression Tests**: Add assertions in [src/components/__tests__/TabletLayout.test.tsx](../../src/components/__tests__/TabletLayout.test.tsx) and [src/engine/__tests__/sudoku.test.mjs](../../src/engine/__tests__/sudoku.test.mjs) covering **all** modes and sizes.
5. **Re-Verify**: Run `npx tsc --noEmit`, `npx expo lint`, `npm test`, and `npx expo-doctor`.
