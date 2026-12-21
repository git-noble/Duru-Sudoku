import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createDefaultStats,
  DEFAULT_SETTINGS,
  parseLegacyStats,
  parseSavedGame,
  parseSettings,
  parseStats,
  type AllStats,
  type AppSettings,
  type SavedGameState,
} from '@/storage/gameParsers';

export type {
  AllStats,
  AppSettings,
  DifficultyStats,
  ModeStats,
  SavedGameState,
} from '@/storage/gameParsers';
export { createDefaultStats, DEFAULT_SETTINGS } from '@/storage/gameParsers';

const GAME_STATE_KEY = 'sudoku_saved_game_v2';
const LEGACY_GAME_STATE_KEY = 'sudoku_saved_game_v1';
const SETTINGS_KEY = 'sudoku_settings_v1';
const STATS_KEY = 'sudoku_stats_v2';
const LEGACY_STATS_KEY = 'sudoku_stats_v1';

export const DEFAULT_STATS: AllStats = createDefaultStats();

function logStorageError(op: string, error: unknown): void {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn(`[gameStorage] ${op} failed:`, error);
  }
}

export async function loadSavedGame(): Promise<SavedGameState | null> {
  try {
    const raw =
      (await AsyncStorage.getItem(GAME_STATE_KEY)) ??
      (await AsyncStorage.getItem(LEGACY_GAME_STATE_KEY));
    if (!raw) return null;
    return parseSavedGame(raw);
  } catch (error) {
    logStorageError('loadSavedGame', error);
    return null;
  }
}

export async function saveGame(state: SavedGameState): Promise<void> {
  try {
    await AsyncStorage.setItem(GAME_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    logStorageError('saveGame', error);
  }
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return parseSettings(raw);
  } catch (error) {
    logStorageError('loadSettings', error);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    logStorageError('saveSettings', error);
  }
}

export async function loadStats(): Promise<AllStats> {
  try {
    const raw = await AsyncStorage.getItem(STATS_KEY);
    if (raw) {
      return parseStats(raw);
    }

    const legacyRaw = await AsyncStorage.getItem(LEGACY_STATS_KEY);
    if (legacyRaw) {
      return parseLegacyStats(legacyRaw);
    }
    return createDefaultStats();
  } catch (error) {
    logStorageError('loadStats', error);
    return createDefaultStats();
  }
}

export async function saveStats(stats: AllStats): Promise<void> {
  try {
    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (error) {
    logStorageError('saveStats', error);
  }
}

export async function clearStats(): Promise<AllStats> {
  const fresh = createDefaultStats();
  await saveStats(fresh);
  return fresh;
}
