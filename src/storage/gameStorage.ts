import AsyncStorage from '@react-native-async-storage/async-storage';
import { GAME_MODES, getModeConfig, type Difficulty, type GameMode } from '@/engine/sudoku';
import type { ColorPaletteId, ThemePreference } from '@/theme/colors';

const GAME_STATE_KEY = 'sudoku_saved_game_v2';
const LEGACY_GAME_STATE_KEY = 'sudoku_saved_game_v1';
const SETTINGS_KEY = 'sudoku_settings_v1';
const STATS_KEY = 'sudoku_stats_v2';
const LEGACY_STATS_KEY = 'sudoku_stats_v1';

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

function createEmptyModeStats(): ModeStats {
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

export const DEFAULT_STATS: AllStats = createDefaultStats();

function isValidMode(value: unknown): value is GameMode {
  return typeof value === 'string' && (GAME_MODES as string[]).includes(value);
}

function isValidDifficulty(value: unknown): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

export async function loadSavedGame(): Promise<SavedGameState | null> {
  try {
    const raw =
      (await AsyncStorage.getItem(GAME_STATE_KEY)) ??
      (await AsyncStorage.getItem(LEGACY_GAME_STATE_KEY));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedGameState>;
    const mode: GameMode = isValidMode(parsed.mode) ? parsed.mode : 'classic9';
    const expectedLen = getModeConfig(mode).cellCount;

    if (
      !isValidDifficulty(parsed.difficulty) ||
      !Array.isArray(parsed.puzzle) ||
      parsed.puzzle.length !== expectedLen ||
      !Array.isArray(parsed.solution) ||
      parsed.solution.length !== expectedLen ||
      !Array.isArray(parsed.board) ||
      parsed.board.length !== expectedLen ||
      !Array.isArray(parsed.notes) ||
      parsed.notes.length !== expectedLen
    ) {
      return null;
    }

    return {
      mode,
      puzzle: parsed.puzzle,
      solution: parsed.solution,
      board: parsed.board,
      notes: parsed.notes,
      difficulty: parsed.difficulty,
      elapsedSeconds: typeof parsed.elapsedSeconds === 'number' ? parsed.elapsedSeconds : 0,
      mistakes: typeof parsed.mistakes === 'number' ? parsed.mistakes : 0,
      hintsUsed: typeof parsed.hintsUsed === 'number' ? parsed.hintsUsed : 0,
      isCompleted: Boolean(parsed.isCompleted),
    };
  } catch {
    return null;
  }
}

export async function saveGame(state: SavedGameState): Promise<void> {
  try {
    await AsyncStorage.setItem(GAME_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export async function loadStats(): Promise<AllStats> {
  try {
    const raw = await AsyncStorage.getItem(STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AllStats>;
      const defaults = createDefaultStats();
      for (const m of GAME_MODES) {
        if (parsed[m]) {
          defaults[m] = {
            easy: { ...defaults[m].easy, ...parsed[m]?.easy },
            medium: { ...defaults[m].medium, ...parsed[m]?.medium },
            hard: { ...defaults[m].hard, ...parsed[m]?.hard },
          };
        }
      }
      return defaults;
    }

    // Migrate legacy v1 classic9 stats if present
    const legacyRaw = await AsyncStorage.getItem(LEGACY_STATS_KEY);
    const defaults = createDefaultStats();
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<ModeStats>;
      defaults.classic9 = {
        easy: { ...defaults.classic9.easy, ...legacy.easy },
        medium: { ...defaults.classic9.medium, ...legacy.medium },
        hard: { ...defaults.classic9.hard, ...legacy.hard },
      };
    }
    return defaults;
  } catch {
    return createDefaultStats();
  }
}

export async function saveStats(stats: AllStats): Promise<void> {
  try {
    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

export async function clearStats(): Promise<AllStats> {
  const fresh = createDefaultStats();
  await saveStats(fresh);
  return fresh;
}
