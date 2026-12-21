import type { Difficulty, GameMode } from '@/engine/sudoku';
import type { ColorPaletteId, ThemePreference } from '@/theme/colors';

const MODES: GameMode[] = ['classic9', 'grid12', 'grid16', 'samurai'];
const MODE_SPECS: Record<GameMode, { gridSize: number; cellCount: number; maxDigit: number }> = {
  classic9: { gridSize: 9, cellCount: 81, maxDigit: 9 },
  grid12: { gridSize: 12, cellCount: 144, maxDigit: 12 },
  grid16: { gridSize: 16, cellCount: 256, maxDigit: 16 },
  samurai: { gridSize: 21, cellCount: 441, maxDigit: 9 },
};
const SAMURAI_ORIGINS: readonly [number, number][] = [
  [0, 0],
  [0, 12],
  [12, 0],
  [12, 12],
  [6, 6],
];
const VOID_CELL = -1;

export interface SavedGameState {
  mode: GameMode;
  puzzle: number[];
  solution: number[];
  board: number[];
  notes: number[][];
  difficulty: Difficulty;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  isCompleted: boolean;
}

export interface AppSettings {
  themePreference: ThemePreference;
  colorPalette: ColorPaletteId;
  highlightErrors: boolean;
  hapticsEnabled: boolean;
  autoClearNotes: boolean;
  useLettersForLargeGrids: boolean;
}

export interface DifficultyStats {
  gamesWon: number;
  bestTimeSeconds: number | null;
  currentStreak: number;
}

export type ModeStats = Record<Difficulty, DifficultyStats>;
export type AllStats = Record<GameMode, ModeStats>;

export const DEFAULT_SETTINGS: AppSettings = {
  themePreference: 'system',
  colorPalette: 'classic',
  highlightErrors: true,
  hapticsEnabled: true,
  autoClearNotes: true,
  useLettersForLargeGrids: true,
};

export function createEmptyModeStats(): ModeStats {
  return {
    easy: { gamesWon: 0, bestTimeSeconds: null, currentStreak: 0 },
    medium: { gamesWon: 0, bestTimeSeconds: null, currentStreak: 0 },
    hard: { gamesWon: 0, bestTimeSeconds: null, currentStreak: 0 },
  };
}

export function createDefaultStats(): AllStats {
  return {
    classic9: createEmptyModeStats(),
    grid12: createEmptyModeStats(),
    grid16: createEmptyModeStats(),
    samurai: createEmptyModeStats(),
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isValidMode(value: unknown): value is GameMode {
  return typeof value === 'string' && (MODES as string[]).includes(value);
}

function isValidDifficulty(value: unknown): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

function isActiveCell(mode: GameMode, index: number): boolean {
  if (mode !== 'samurai') return true;
  const row = Math.floor(index / 21);
  const col = index % 21;
  return SAMURAI_ORIGINS.some(
    ([sr, sc]) => row >= sr && row < sr + 9 && col >= sc && col < sc + 9
  );
}

function isValidGridValues(
  arr: unknown,
  mode: GameMode,
  allowZero: boolean
): arr is number[] {
  const { cellCount, maxDigit } = MODE_SPECS[mode];
  if (!Array.isArray(arr) || arr.length !== cellCount) return false;

  for (let i = 0; i < cellCount; i++) {
    const val = arr[i];
    if (typeof val !== 'number' || !Number.isInteger(val)) return false;
    if (!isActiveCell(mode, i)) {
      if (val !== VOID_CELL) return false;
    } else {
      const minVal = allowZero ? 0 : 1;
      if (val < minVal || val > maxDigit) return false;
    }
  }
  return true;
}

function isValidNotesArray(arr: unknown, mode: GameMode): arr is number[][] {
  const { cellCount, maxDigit } = MODE_SPECS[mode];
  if (!Array.isArray(arr) || arr.length !== cellCount) return false;

  for (let i = 0; i < cellCount; i++) {
    const cellNotes = arr[i];
    if (!Array.isArray(cellNotes)) return false;
    for (let j = 0; j < cellNotes.length; j++) {
      const d = cellNotes[j];
      if (typeof d !== 'number' || !Number.isInteger(d) || d < 1 || d > maxDigit) {
        return false;
      }
    }
  }
  return true;
}

export function parseSavedGame(raw: string): SavedGameState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return null;

    let mode: GameMode = 'classic9';
    if (parsed.mode !== undefined) {
      if (!isValidMode(parsed.mode)) return null;
      mode = parsed.mode;
    }

    if (!isValidDifficulty(parsed.difficulty)) return null;
    if (!isValidGridValues(parsed.puzzle, mode, true)) return null;
    if (!isValidGridValues(parsed.solution, mode, false)) return null;
    if (!isValidGridValues(parsed.board, mode, true)) return null;
    if (!isValidNotesArray(parsed.notes, mode)) return null;

    return {
      mode,
      puzzle: parsed.puzzle,
      solution: parsed.solution,
      board: parsed.board,
      notes: parsed.notes,
      difficulty: parsed.difficulty,
      elapsedSeconds: isNonNegativeInt(parsed.elapsedSeconds) ? parsed.elapsedSeconds : 0,
      mistakes: isNonNegativeInt(parsed.mistakes) ? parsed.mistakes : 0,
      hintsUsed: isNonNegativeInt(parsed.hintsUsed) ? parsed.hintsUsed : 0,
      isCompleted: typeof parsed.isCompleted === 'boolean' ? parsed.isCompleted : false,
    };
  } catch {
    return null;
  }
}

export function parseSettings(raw: string): AppSettings {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return DEFAULT_SETTINGS;

    const themePreference: ThemePreference =
      parsed.themePreference === 'system' ||
      parsed.themePreference === 'light' ||
      parsed.themePreference === 'dark'
        ? parsed.themePreference
        : DEFAULT_SETTINGS.themePreference;

    const colorPalette: ColorPaletteId =
      parsed.colorPalette === 'classic' || parsed.colorPalette === 'ocean'
        ? parsed.colorPalette
        : DEFAULT_SETTINGS.colorPalette;

    return {
      themePreference,
      colorPalette,
      highlightErrors:
        typeof parsed.highlightErrors === 'boolean'
          ? parsed.highlightErrors
          : DEFAULT_SETTINGS.highlightErrors,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : DEFAULT_SETTINGS.hapticsEnabled,
      autoClearNotes:
        typeof parsed.autoClearNotes === 'boolean'
          ? parsed.autoClearNotes
          : DEFAULT_SETTINGS.autoClearNotes,
      useLettersForLargeGrids:
        typeof parsed.useLettersForLargeGrids === 'boolean'
          ? parsed.useLettersForLargeGrids
          : DEFAULT_SETTINGS.useLettersForLargeGrids,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function sanitizeDifficultyStats(raw: unknown): DifficultyStats {
  const fallback: DifficultyStats = { gamesWon: 0, bestTimeSeconds: null, currentStreak: 0 };
  if (!isPlainObject(raw)) return fallback;

  return {
    gamesWon: isNonNegativeInt(raw.gamesWon) ? raw.gamesWon : 0,
    bestTimeSeconds: isNonNegativeInt(raw.bestTimeSeconds) ? raw.bestTimeSeconds : null,
    currentStreak: isNonNegativeInt(raw.currentStreak) ? raw.currentStreak : 0,
  };
}

function sanitizeModeStats(raw: unknown): ModeStats {
  const fallback = createEmptyModeStats();
  if (!isPlainObject(raw)) return fallback;

  return {
    easy: sanitizeDifficultyStats(raw.easy),
    medium: sanitizeDifficultyStats(raw.medium),
    hard: sanitizeDifficultyStats(raw.hard),
  };
}

export function parseStats(raw: string): AllStats {
  const defaults = createDefaultStats();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return defaults;

    for (const mode of MODES) {
      if (parsed[mode] !== undefined) {
        defaults[mode] = sanitizeModeStats(parsed[mode]);
      }
    }
    return defaults;
  } catch {
    return defaults;
  }
}

export function parseLegacyStats(raw: string): AllStats {
  const defaults = createDefaultStats();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return defaults;
    defaults.classic9 = sanitizeModeStats(parsed);
    return defaults;
  } catch {
    return defaults;
  }
}
