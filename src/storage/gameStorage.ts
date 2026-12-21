import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Difficulty } from '@/engine/sudoku';
import type { ColorPaletteId, ThemePreference } from '@/theme/colors';

const GAME_STATE_KEY = 'sudoku_saved_game_v1';
const SETTINGS_KEY = 'sudoku_settings_v1';
const STATS_KEY = 'sudoku_stats_v1';

export interface SavedGameState {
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
}

export interface DifficultyStats {
  gamesWon: number;
  bestTimeSeconds: number | null;
  currentStreak: number;
}

export type AllStats = Record<Difficulty, DifficultyStats>;

export const DEFAULT_SETTINGS: AppSettings = {
  themePreference: 'system',
  colorPalette: 'classic',
  highlightErrors: true,
  hapticsEnabled: true,
  autoClearNotes: true,
};

export const DEFAULT_STATS: AllStats = {
  easy: { gamesWon: 0, bestTimeSeconds: null, currentStreak: 0 },
  medium: { gamesWon: 0, bestTimeSeconds: null, currentStreak: 0 },
  hard: { gamesWon: 0, bestTimeSeconds: null, currentStreak: 0 },
};

export async function loadSavedGame(): Promise<SavedGameState | null> {
  try {
    const raw = await AsyncStorage.getItem(GAME_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGameState;
    if (
      !Array.isArray(parsed.puzzle) ||
      parsed.puzzle.length !== 81 ||
      !Array.isArray(parsed.solution) ||
      parsed.solution.length !== 81 ||
      !Array.isArray(parsed.board) ||
      parsed.board.length !== 81 ||
      !Array.isArray(parsed.notes) ||
      parsed.notes.length !== 81
    ) {
      return null;
    }
    return parsed;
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
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<AllStats>;
    return {
      easy: { ...DEFAULT_STATS.easy, ...parsed.easy },
      medium: { ...DEFAULT_STATS.medium, ...parsed.medium },
      hard: { ...DEFAULT_STATS.hard, ...parsed.hard },
    };
  } catch {
    return DEFAULT_STATS;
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
  await saveStats(DEFAULT_STATS);
  return DEFAULT_STATS;
}
