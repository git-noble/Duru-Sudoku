import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  applyDigitAction,
  applyEraseAction,
  applyHintAction,
  applyUndoAction,
  createEmptyNotes,
  generatePuzzle,
  getDigitCounts,
  getExpectedDigitTotals,
  getModeConfig,
  type Difficulty,
  type GameMode,
  type GameMoveState,
  type MoveSnapshot,
} from '@/engine/sudoku';
import {
  clearStats,
  createDefaultStats,
  DEFAULT_SETTINGS,
  loadSavedGame,
  loadSettings,
  loadStats,
  saveGame,
  saveSettings,
  saveStats,
  type AllStats,
  type AppSettings,
} from '@/storage/gameStorage';

const MAX_UNDO_HISTORY = 100;

export function useSudokuGame() {
  const [isReady, setIsReady] = useState(false);
  const [mode, setMode] = useState<GameMode>('classic9');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [puzzle, setPuzzle] = useState<number[]>(() => new Array(81).fill(0));
  const [solution, setSolution] = useState<number[]>(() => new Array(81).fill(0));
  const [board, setBoard] = useState<number[]>(() => new Array(81).fill(0));
  const [notes, setNotes] = useState<number[][]>(() => createEmptyNotes('classic9'));
  const [history, setHistory] = useState<MoveSnapshot[]>([]);

  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<AllStats>(createDefaultStats);
  const [modalPauseCount, setModalPauseCount] = useState(0);

  const statsRecordedRef = useRef(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  const triggerHaptic = useCallback(
    (type: 'selection' | 'success' | 'error' | 'light') => {
      if (!settings.hapticsEnabled || Platform.OS === 'web') return;
      try {
        if (type === 'selection') {
          Haptics.selectionAsync().catch(() => {});
        } else if (type === 'success') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        } else if (type === 'error') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
      } catch {
        // ignore haptic unavailability
      }
    },
    [settings.hapticsEnabled]
  );

  const startNewGame = useCallback(
    (nextDifficulty: Difficulty, nextMode: GameMode = mode) => {
      const generated = generatePuzzle(nextDifficulty, nextMode);
      statsRecordedRef.current = false;
      setMode(nextMode);
      setDifficulty(nextDifficulty);
      setPuzzle(generated.puzzle);
      setSolution(generated.solution);
      setBoard([...generated.puzzle]);
      setNotes(createEmptyNotes(nextMode));
      setHistory([]);
      setSelectedCell(null);
      setNotesMode(false);
      setIsPaused(false);
      setIsCompleted(false);
      setElapsedSeconds(0);
      setMistakes(0);
      setHintsUsed(0);
      triggerHaptic('light');
    },
    [mode, triggerHaptic]
  );

  const restartCurrentPuzzle = useCallback(() => {
    statsRecordedRef.current = false;
    setBoard([...puzzle]);
    setNotes(createEmptyNotes(mode));
    setHistory([]);
    setSelectedCell(null);
    setNotesMode(false);
    setIsPaused(false);
    setIsCompleted(false);
    setElapsedSeconds(0);
    setMistakes(0);
    setHintsUsed(0);
    triggerHaptic('light');
  }, [puzzle, mode, triggerHaptic]);

  // Initial load from AsyncStorage
  useEffect(() => {
    let mounted = true;
    Promise.all([loadSavedGame(), loadSettings(), loadStats()])
      .then(([savedGame, savedSettings, savedStats]) => {
        if (!mounted) return;
        setSettings(savedSettings);
        setStats(savedStats);

        if (savedGame) {
          setMode(savedGame.mode);
          setDifficulty(savedGame.difficulty);
          setPuzzle(savedGame.puzzle);
          setSolution(savedGame.solution);
          setBoard(savedGame.board);
          setNotes(savedGame.notes);
          setElapsedSeconds(savedGame.elapsedSeconds);
          setMistakes(savedGame.mistakes);
          setHintsUsed(savedGame.hintsUsed);
          setIsCompleted(savedGame.isCompleted);
          statsRecordedRef.current = savedGame.isCompleted;
        } else {
          const generated = generatePuzzle('easy', 'classic9');
          setMode('classic9');
          setDifficulty('easy');
          setPuzzle(generated.puzzle);
          setSolution(generated.solution);
          setBoard([...generated.puzzle]);
          setNotes(createEmptyNotes('classic9'));
        }
      })
      .finally(() => {
        if (mounted) setIsReady(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const persistSnapshot = useCallback(
    (secondsToSave: number) => {
      if (!isReady || puzzle.length !== getModeConfig(mode).cellCount) return;
      if (puzzle.every((v) => v <= 0)) return;
      saveGame({
        mode,
        puzzle,
        solution,
        board,
        notes,
        difficulty,
        elapsedSeconds: secondsToSave,
        mistakes,
        hintsUsed,
        isCompleted,
      });
    },
    [isReady, mode, puzzle, solution, board, notes, difficulty, mistakes, hintsUsed, isCompleted]
  );

  useEffect(() => {
    persistSnapshot(elapsedRef.current);
  }, [persistSnapshot, isPaused]);

  useEffect(() => {
    if (!isReady || elapsedSeconds === 0 || elapsedSeconds % 10 !== 0) return;
    persistSnapshot(elapsedSeconds);
  }, [isReady, elapsedSeconds, persistSnapshot]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        persistSnapshot(elapsedRef.current);
        if (!isCompleted) {
          setIsPaused(true);
        }
      }
    });
    return () => sub.remove();
  }, [isCompleted, persistSnapshot]);

  useEffect(() => {
    if (!isReady || isPaused || isCompleted || modalPauseCount > 0) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isReady, isPaused, isCompleted, modalPauseCount]);

  useEffect(() => {
    if (!isReady || !isCompleted || statsRecordedRef.current) return;
    statsRecordedRef.current = true;
    triggerHaptic('success');

    setStats((prev) => {
      const current = prev[mode][difficulty];
      const nextBest =
        current.bestTimeSeconds === null
          ? elapsedSeconds
          : Math.min(current.bestTimeSeconds, elapsedSeconds);
      const updated: AllStats = {
        ...prev,
        [mode]: {
          ...prev[mode],
          [difficulty]: {
            gamesWon: current.gamesWon + 1,
            bestTimeSeconds: nextBest,
            currentStreak: current.currentStreak + 1,
          },
        },
      };
      saveStats(updated);
      return updated;
    });
  }, [isReady, isCompleted, mode, difficulty, elapsedSeconds, triggerHaptic]);

  const moveState: GameMoveState = useMemo(
    () => ({
      mode,
      puzzle,
      solution,
      board,
      notes,
      history,
      mistakes,
      hintsUsed,
      isCompleted,
    }),
    [mode, puzzle, solution, board, notes, history, mistakes, hintsUsed, isCompleted]
  );

  const commitMoveState = useCallback((next: GameMoveState) => {
    setBoard(next.board);
    setNotes(next.notes);
    setHistory(next.history);
    setMistakes(next.mistakes);
    setHintsUsed(next.hintsUsed);
    setIsCompleted(next.isCompleted);
  }, []);

  const selectCell = useCallback(
    (index: number) => {
      if (isPaused) return;
      setSelectedCell(index);
      triggerHaptic('selection');
    },
    [isPaused, triggerHaptic]
  );

  const enterDigit = useCallback(
    (digit: number) => {
      if (isPaused || isCompleted || selectedCell === null) return;
      const next = applyDigitAction(
        moveState,
        selectedCell,
        digit,
        { notesMode, autoClearNotes: settings.autoClearNotes },
        MAX_UNDO_HISTORY
      );
      if (next === moveState) return;

      if (notesMode) {
        triggerHaptic('selection');
      } else if (next.mistakes > moveState.mistakes) {
        triggerHaptic('error');
      } else {
        triggerHaptic('light');
      }
      commitMoveState(next);
    },
    [isPaused, isCompleted, selectedCell, moveState, notesMode, settings.autoClearNotes, triggerHaptic, commitMoveState]
  );

  const eraseCell = useCallback(() => {
    if (isPaused || isCompleted || selectedCell === null) return;
    const next = applyEraseAction(moveState, selectedCell, MAX_UNDO_HISTORY);
    if (next === moveState) return;
    triggerHaptic('light');
    commitMoveState(next);
  }, [isPaused, isCompleted, selectedCell, moveState, triggerHaptic, commitMoveState]);

  const undo = useCallback(() => {
    if (isPaused || isCompleted || history.length === 0) return;
    const next = applyUndoAction(moveState);
    if (next === moveState) return;
    triggerHaptic('light');
    commitMoveState(next);
  }, [isPaused, isCompleted, history.length, moveState, triggerHaptic, commitMoveState]);

  const useHint = useCallback(() => {
    if (isPaused || isCompleted) return;
    const { nextState, targetCell } = applyHintAction(
      moveState,
      selectedCell,
      settings.autoClearNotes,
      MAX_UNDO_HISTORY
    );
    if (targetCell === null) return;
    setSelectedCell(targetCell);
    triggerHaptic('success');
    commitMoveState(nextState);
  }, [isPaused, isCompleted, moveState, selectedCell, settings.autoClearNotes, triggerHaptic, commitMoveState]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const resetAllStats = useCallback(async () => {
    const fresh = await clearStats();
    setStats(fresh);
  }, []);

  const pushModalPause = useCallback(() => {
    setModalPauseCount((c) => c + 1);
  }, []);

  const popModalPause = useCallback(() => {
    setModalPauseCount((c) => Math.max(0, c - 1));
  }, []);

  const digitCounts = useMemo(
    () => getDigitCounts(board, solution, mode),
    [board, solution, mode]
  );
  const digitTotals = useMemo(
    () => getExpectedDigitTotals(solution, mode),
    [solution, mode]
  );

  return {
    isReady,
    mode,
    difficulty,
    puzzle,
    solution,
    board,
    notes,
    selectedCell,
    notesMode,
    isPaused,
    isCompleted,
    elapsedSeconds,
    mistakes,
    hintsUsed,
    canUndo: history.length > 0,
    digitCounts,
    digitTotals,
    settings,
    stats,
    setNotesMode,
    setIsPaused,
    selectCell,
    enterDigit,
    eraseCell,
    undo,
    useHint,
    startNewGame,
    restartCurrentPuzzle,
    updateSettings,
    resetAllStats,
    pushModalPause,
    popModalPause,
  };
}
