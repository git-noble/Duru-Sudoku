export type Difficulty = 'easy' | 'medium' | 'hard';

export interface PuzzleData {
  puzzle: number[];
  solution: number[];
  difficulty: Difficulty;
  clues: number;
}

export interface MoveSnapshot {
  board: number[];
  notes: number[][];
}

export const GRID_SIZE = 9;
export const CELL_COUNT = 81;
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const CLUE_TARGETS: Record<Difficulty, { min: number; max: number }> = {
  easy: { min: 40, max: 44 },
  medium: { min: 32, max: 35 },
  hard: { min: 25, max: 28 },
};

export function createEmptyNotes(): number[][] {
  return Array.from({ length: CELL_COUNT }, () => []);
}

export function cloneNotes(notes: number[][]): number[][] {
  return notes.map((cellNotes) => [...cellNotes]);
}

export function getRow(index: number): number {
  return Math.floor(index / GRID_SIZE);
}

export function getCol(index: number): number {
  return index % GRID_SIZE;
}

export function getBox(index: number): number {
  const row = Math.floor(getRow(index) / 3);
  const col = Math.floor(getCol(index) / 3);
  return row * 3 + col;
}

export function isSamePeer(a: number, b: number): boolean {
  if (a === b) return false;
  return getRow(a) === getRow(b) || getCol(a) === getCol(b) || getBox(a) === getBox(b);
}

export function getPeerIndices(index: number): number[] {
  const row = getRow(index);
  const col = getCol(index);
  const boxStartRow = Math.floor(row / 3) * 3;
  const boxStartCol = Math.floor(col / 3) * 3;
  const peers = new Set<number>();

  for (let i = 0; i < GRID_SIZE; i++) {
    peers.add(row * GRID_SIZE + i);
    peers.add(i * GRID_SIZE + col);
  }

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      peers.add((boxStartRow + r) * GRID_SIZE + (boxStartCol + c));
    }
  }

  peers.delete(index);
  return Array.from(peers);
}

const PEER_CACHE: number[][] = Array.from({ length: CELL_COUNT }, (_, i) => getPeerIndices(i));

const HOUSES: number[][] = (() => {
  const houses: number[][] = [];
  for (let r = 0; r < 9; r++) {
    houses.push(Array.from({ length: 9 }, (_, c) => r * 9 + c));
  }
  for (let c = 0; c < 9; c++) {
    houses.push(Array.from({ length: 9 }, (_, r) => r * 9 + c));
  }
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const box: number[] = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          box.push((br * 3 + r) * 9 + (bc * 3 + c));
        }
      }
      houses.push(box);
    }
  }
  return houses;
})();

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getCandidateMask(board: number[], index: number): number {
  let used = 0;
  const peers = PEER_CACHE[index];
  for (let i = 0; i < peers.length; i++) {
    const val = board[peers[i]];
    if (val !== 0) {
      used |= 1 << val;
    }
  }
  return (~used) & 0x3fe; // bits 1..9
}

function bitCount(mask: number): number {
  let count = 0;
  let m = mask;
  while (m !== 0) {
    m &= m - 1;
    count++;
  }
  return count;
}

function singleDigitFromMask(mask: number): number {
  for (let d = 1; d <= 9; d++) {
    if (mask === 1 << d) return d;
  }
  return 0;
}

/**
 * Checks whether a puzzle can be solved purely using Naked Singles and Hidden Singles
 * (no guessing or advanced chains required).
 */
export function canSolveWithSingles(puzzle: number[], includeHiddenSingles = true): boolean {
  const working = [...puzzle];
  let progress = true;

  while (progress) {
    progress = false;

    // 1. Naked Singles
    for (let i = 0; i < CELL_COUNT; i++) {
      if (working[i] !== 0) continue;
      const mask = getCandidateMask(working, i);
      if (mask === 0) return false;
      if (bitCount(mask) === 1) {
        working[i] = singleDigitFromMask(mask);
        progress = true;
      }
    }

    if (progress || !includeHiddenSingles) continue;

    // 2. Hidden Singles across rows, columns, and boxes
    for (let h = 0; h < HOUSES.length; h++) {
      const house = HOUSES[h];
      for (let d = 1; d <= 9; d++) {
        const bit = 1 << d;
        let matchIndex = -1;
        let alreadyPlaced = false;

        for (let k = 0; k < 9; k++) {
          const idx = house[k];
          if (working[idx] === d) {
            alreadyPlaced = true;
            break;
          }
          if (working[idx] === 0 && (getCandidateMask(working, idx) & bit) !== 0) {
            if (matchIndex === -1) {
              matchIndex = idx;
            } else {
              matchIndex = -2; // multiple cells can hold digit d
              break;
            }
          }
        }

        if (!alreadyPlaced && matchIndex >= 0) {
          working[matchIndex] = d;
          progress = true;
        }
      }
    }
  }

  return working.every((v) => v !== 0);
}

function findMrvCell(board: number[]): { index: number; mask: number } | null {
  let bestIndex = -1;
  let bestMask = 0;
  let bestCount = 10;

  for (let i = 0; i < CELL_COUNT; i++) {
    if (board[i] !== 0) continue;
    const mask = getCandidateMask(board, i);
    const count = bitCount(mask);
    if (count === 0) {
      return { index: i, mask: 0 };
    }
    if (count < bestCount) {
      bestCount = count;
      bestIndex = i;
      bestMask = mask;
      if (count === 1) break;
    }
  }

  return bestIndex === -1 ? null : { index: bestIndex, mask: bestMask };
}

function fillBoard(board: number[]): boolean {
  const next = findMrvCell(board);
  if (!next) return true;
  if (next.mask === 0) return false;

  const candidates: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if ((next.mask & (1 << d)) !== 0) {
      candidates.push(d);
    }
  }

  for (const digit of shuffle(candidates)) {
    board[next.index] = digit;
    if (fillBoard(board)) {
      return true;
    }
    board[next.index] = 0;
  }

  return false;
}

export function generateSolvedBoard(): number[] {
  const board = new Array<number>(CELL_COUNT).fill(0);
  fillBoard(board);
  return board;
}

export function countSolutions(board: number[], limit = 2): number {
  const working = [...board];

  function search(): number {
    const next = findMrvCell(working);
    if (!next) return 1;
    if (next.mask === 0) return 0;

    let total = 0;
    for (let d = 1; d <= 9; d++) {
      if ((next.mask & (1 << d)) === 0) continue;
      working[next.index] = d;
      total += search();
      working[next.index] = 0;
      if (total >= limit) {
        return total;
      }
    }
    return total;
  }

  return search();
}

function buildCandidatePuzzle(difficulty: Difficulty): PuzzleData {
  const solution = generateSolvedBoard();
  const puzzle = [...solution];
  const { min, max } = CLUE_TARGETS[difficulty];
  const targetClues = min + Math.floor(Math.random() * (max - min + 1));

  // Try symmetric removal first for balanced visual layout, then single cells if needed
  const halfIndices = shuffle(Array.from({ length: 41 }, (_, i) => i));
  let clues = CELL_COUNT;

  for (const idx of halfIndices) {
    if (clues <= targetClues) break;
    const mirror = CELL_COUNT - 1 - idx;
    if (puzzle[idx] === 0) continue;

    if (idx === mirror) {
      const saved = puzzle[idx];
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        clues -= 1;
      } else {
        puzzle[idx] = saved;
      }
    } else if (clues - 2 >= targetClues) {
      const savedA = puzzle[idx];
      const savedB = puzzle[mirror];
      puzzle[idx] = 0;
      puzzle[mirror] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        clues -= 2;
      } else {
        puzzle[idx] = savedA;
        puzzle[mirror] = savedB;
      }
    }
  }

  if (clues > targetClues) {
    const remaining = shuffle(Array.from({ length: CELL_COUNT }, (_, i) => i));
    for (const idx of remaining) {
      if (clues <= targetClues) break;
      if (puzzle[idx] === 0) continue;
      const saved = puzzle[idx];
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) === 1) {
        clues -= 1;
      } else {
        puzzle[idx] = saved;
      }
    }
  }

  return {
    puzzle,
    solution,
    difficulty,
    clues,
  };
}

function matchesDifficultyLogic(puzzle: number[], difficulty: Difficulty): boolean {
  if (difficulty === 'easy') {
    return canSolveWithSingles(puzzle, true);
  }
  if (difficulty === 'medium') {
    // Medium should not fall apart purely from naked singles alone
    return !canSolveWithSingles(puzzle, false);
  }
  // Hard should require logic beyond naked & hidden singles
  return !canSolveWithSingles(puzzle, true);
}

export function generatePuzzle(difficulty: Difficulty): PuzzleData {
  const maxAttempts = 12;
  let fallback: PuzzleData | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const candidate = buildCandidatePuzzle(difficulty);
    fallback = candidate;
    if (matchesDifficultyLogic(candidate.puzzle, difficulty)) {
      return candidate;
    }
  }

  return fallback!;
}

export function isValidPlacement(board: number[], index: number, digit: number): boolean {
  if (digit < 1 || digit > 9) return false;
  const peers = PEER_CACHE[index];
  for (let i = 0; i < peers.length; i++) {
    if (board[peers[i]] === digit) return false;
  }
  return true;
}

export function hasConflictAt(board: number[], index: number): boolean {
  const val = board[index];
  if (val === 0) return false;
  const peers = PEER_CACHE[index];
  for (let i = 0; i < peers.length; i++) {
    if (board[peers[i]] === val) return true;
  }
  return false;
}

export function isBoardSolved(board: number[], solution: number[]): boolean {
  for (let i = 0; i < CELL_COUNT; i++) {
    if (board[i] === 0 || board[i] !== solution[i]) return false;
  }
  return true;
}

export function clearPeerNotes(notes: number[][], index: number, digit: number): number[][] {
  const next = cloneNotes(notes);
  next[index] = [];
  const peers = PEER_CACHE[index];
  for (let i = 0; i < peers.length; i++) {
    const peerIdx = peers[i];
    if (next[peerIdx].length > 0) {
      next[peerIdx] = next[peerIdx].filter((n) => n !== digit);
    }
  }
  return next;
}

export function getDigitCounts(board: number[], solution: number[]): Record<number, number> {
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (let i = 0; i < CELL_COUNT; i++) {
    const val = board[i];
    if (val >= 1 && val <= 9 && val === solution[i]) {
      counts[val] += 1;
    }
  }
  return counts;
}

export function pickHintCell(board: number[], selectedIndex: number | null): number | null {
  if (selectedIndex !== null && board[selectedIndex] === 0) {
    return selectedIndex;
  }

  let bestIndex: number | null = null;
  let bestCount = 10;

  for (let i = 0; i < CELL_COUNT; i++) {
    if (board[i] !== 0) continue;
    const count = bitCount(getCandidateMask(board, i));
    if (count < bestCount) {
      bestCount = count;
      bestIndex = i;
      if (count <= 1) break;
    }
  }

  return bestIndex;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface GameMoveState {
  puzzle: number[];
  solution: number[];
  board: number[];
  notes: number[][];
  history: MoveSnapshot[];
  mistakes: number;
  hintsUsed: number;
  isCompleted: boolean;
}

export function applyDigitAction(
  state: GameMoveState,
  selectedCell: number | null,
  digit: number,
  options: { notesMode: boolean; autoClearNotes: boolean },
  maxHistory = 100
): GameMoveState {
  if (state.isCompleted || selectedCell === null) return state;
  if (state.puzzle[selectedCell] !== 0) return state;

  const snapshot: MoveSnapshot = {
    board: [...state.board],
    notes: cloneNotes(state.notes),
  };
  const nextHistory = [...state.history, snapshot].slice(-maxHistory);

  if (options.notesMode) {
    if (state.board[selectedCell] !== 0) return state;
    const nextNotes = cloneNotes(state.notes);
    const cellNotes = nextNotes[selectedCell];
    nextNotes[selectedCell] = cellNotes.includes(digit)
      ? cellNotes.filter((n) => n !== digit)
      : [...cellNotes, digit].sort((a, b) => a - b);

    return {
      ...state,
      notes: nextNotes,
      history: nextHistory,
    };
  }

  if (state.board[selectedCell] === digit) {
    const nextBoard = [...state.board];
    nextBoard[selectedCell] = 0;
    return {
      ...state,
      board: nextBoard,
      history: nextHistory,
    };
  }

  const nextBoard = [...state.board];
  nextBoard[selectedCell] = digit;
  const isCorrect = state.solution[selectedCell] === digit;

  let nextNotes = state.notes;
  if (isCorrect) {
    if (options.autoClearNotes) {
      nextNotes = clearPeerNotes(state.notes, selectedCell, digit);
    } else {
      nextNotes = cloneNotes(state.notes);
      nextNotes[selectedCell] = [];
    }
  }

  return {
    ...state,
    board: nextBoard,
    notes: nextNotes,
    history: nextHistory,
    mistakes: isCorrect ? state.mistakes : state.mistakes + 1,
    isCompleted: isBoardSolved(nextBoard, state.solution),
  };
}

export function applyEraseAction(
  state: GameMoveState,
  selectedCell: number | null,
  maxHistory = 100
): GameMoveState {
  if (state.isCompleted || selectedCell === null) return state;
  if (state.puzzle[selectedCell] !== 0) return state;
  if (state.board[selectedCell] === 0 && state.notes[selectedCell].length === 0) return state;

  const snapshot: MoveSnapshot = {
    board: [...state.board],
    notes: cloneNotes(state.notes),
  };
  const nextHistory = [...state.history, snapshot].slice(-maxHistory);

  if (state.board[selectedCell] !== 0) {
    const nextBoard = [...state.board];
    nextBoard[selectedCell] = 0;
    return { ...state, board: nextBoard, history: nextHistory };
  }

  const nextNotes = cloneNotes(state.notes);
  nextNotes[selectedCell] = [];
  return { ...state, notes: nextNotes, history: nextHistory };
}

export function applyHintAction(
  state: GameMoveState,
  selectedCell: number | null,
  autoClearNotes: boolean,
  maxHistory = 100
): { nextState: GameMoveState; targetCell: number | null } {
  if (state.isCompleted) return { nextState: state, targetCell: null };
  const target = pickHintCell(state.board, selectedCell);
  if (target === null) return { nextState: state, targetCell: null };

  const snapshot: MoveSnapshot = {
    board: [...state.board],
    notes: cloneNotes(state.notes),
  };
  const nextHistory = [...state.history, snapshot].slice(-maxHistory);

  const digit = state.solution[target];
  const nextBoard = [...state.board];
  nextBoard[target] = digit;

  const nextNotes = autoClearNotes
    ? clearPeerNotes(state.notes, target, digit)
    : (() => {
        const copy = cloneNotes(state.notes);
        copy[target] = [];
        return copy;
      })();

  return {
    targetCell: target,
    nextState: {
      ...state,
      board: nextBoard,
      notes: nextNotes,
      history: nextHistory,
      hintsUsed: state.hintsUsed + 1,
      isCompleted: isBoardSolved(nextBoard, state.solution),
    },
  };
}

export function applyUndoAction(state: GameMoveState): GameMoveState {
  if (state.isCompleted || state.history.length === 0) return state;
  const last = state.history[state.history.length - 1];
  return {
    ...state,
    board: last.board,
    notes: last.notes,
    history: state.history.slice(0, state.history.length - 1),
  };
}
