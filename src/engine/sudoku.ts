export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'classic9' | 'grid12' | 'grid16' | 'samurai';

export interface ModeConfig {
  mode: GameMode;
  gridSize: number;
  maxDigit: number;
  boxRows: number;
  boxCols: number;
  cellCount: number;
  activeCellCount: number;
  clueTargets: Record<Difficulty, { min: number; max: number }>;
}

export const MODE_CONFIGS: Record<GameMode, ModeConfig> = {
  classic9: {
    mode: 'classic9',
    gridSize: 9,
    maxDigit: 9,
    boxRows: 3,
    boxCols: 3,
    cellCount: 81,
    activeCellCount: 81,
    clueTargets: {
      easy: { min: 40, max: 44 },
      medium: { min: 32, max: 35 },
      hard: { min: 25, max: 28 },
    },
  },
  grid12: {
    mode: 'grid12',
    gridSize: 12,
    maxDigit: 12,
    boxRows: 3,
    boxCols: 4,
    cellCount: 144,
    activeCellCount: 144,
    clueTargets: {
      easy: { min: 76, max: 84 },
      medium: { min: 62, max: 70 },
      hard: { min: 50, max: 58 },
    },
  },
  grid16: {
    mode: 'grid16',
    gridSize: 16,
    maxDigit: 16,
    boxRows: 4,
    boxCols: 4,
    cellCount: 256,
    activeCellCount: 256,
    clueTargets: {
      easy: { min: 146, max: 158 },
      medium: { min: 120, max: 132 },
      hard: { min: 98, max: 110 },
    },
  },
  samurai: {
    mode: 'samurai',
    gridSize: 21,
    maxDigit: 9,
    boxRows: 3,
    boxCols: 3,
    cellCount: 441,
    activeCellCount: 369,
    clueTargets: {
      easy: { min: 185, max: 205 },
      medium: { min: 150, max: 170 },
      hard: { min: 120, max: 140 },
    },
  },
};

export const GAME_MODES: GameMode[] = ['classic9', 'grid12', 'grid16', 'samurai'];
export const VOID_CELL = -1;

// Origins (row, col) of the 5 overlapping 9x9 grids in Samurai Sudoku
export const SAMURAI_ORIGINS: readonly [number, number][] = [
  [0, 0],
  [0, 12],
  [12, 0],
  [12, 12],
  [6, 6],
];

export interface PuzzleData {
  mode: GameMode;
  puzzle: number[];
  solution: number[];
  difficulty: Difficulty;
  clues: number;
}

export interface MoveSnapshot {
  board: number[];
  notes: number[][];
}

export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface ModeTopology {
  config: ModeConfig;
  activeMask: boolean[];
  activeIndices: number[];
  peers: number[][];
  houses: number[][];
  fullMask: number;
}

function buildStandardTopology(config: ModeConfig): ModeTopology {
  const { gridSize, maxDigit, boxRows, boxCols, cellCount } = config;
  const activeMask = new Array<boolean>(cellCount).fill(true);
  const activeIndices = Array.from({ length: cellCount }, (_, i) => i);

  const houses: number[][] = [];
  for (let r = 0; r < gridSize; r++) {
    houses.push(Array.from({ length: gridSize }, (_, c) => r * gridSize + c));
  }
  for (let c = 0; c < gridSize; c++) {
    houses.push(Array.from({ length: gridSize }, (_, r) => r * gridSize + c));
  }
  const boxBands = gridSize / boxRows;
  const boxStacks = gridSize / boxCols;
  for (let br = 0; br < boxBands; br++) {
    for (let bc = 0; bc < boxStacks; bc++) {
      const box: number[] = [];
      for (let r = 0; r < boxRows; r++) {
        for (let c = 0; c < boxCols; c++) {
          box.push((br * boxRows + r) * gridSize + (bc * boxCols + c));
        }
      }
      houses.push(box);
    }
  }

  const peers: number[][] = Array.from({ length: cellCount }, (_, index) => {
    const row = Math.floor(index / gridSize);
    const col = index % gridSize;
    const boxStartRow = Math.floor(row / boxRows) * boxRows;
    const boxStartCol = Math.floor(col / boxCols) * boxCols;
    const set = new Set<number>();

    for (let i = 0; i < gridSize; i++) {
      set.add(row * gridSize + i);
      set.add(i * gridSize + col);
    }
    for (let r = 0; r < boxRows; r++) {
      for (let c = 0; c < boxCols; c++) {
        set.add((boxStartRow + r) * gridSize + (boxStartCol + c));
      }
    }
    set.delete(index);
    return Array.from(set);
  });

  const fullMask = ((1 << maxDigit) - 1) << 1;
  return { config, activeMask, activeIndices, peers, houses, fullMask };
}

function buildSamuraiTopology(config: ModeConfig): ModeTopology {
  const { gridSize, maxDigit, cellCount } = config;
  const activeMask = new Array<boolean>(cellCount).fill(false);
  const houses: number[][] = [];
  const peerSets: Set<number>[] = Array.from({ length: cellCount }, () => new Set<number>());

  for (const [sr, sc] of SAMURAI_ORIGINS) {
    for (let lr = 0; lr < 9; lr++) {
      const rowHouse: number[] = [];
      for (let lc = 0; lc < 9; lc++) {
        const idx = (sr + lr) * gridSize + (sc + lc);
        activeMask[idx] = true;
        rowHouse.push(idx);
      }
      houses.push(rowHouse);
    }

    for (let lc = 0; lc < 9; lc++) {
      const colHouse: number[] = [];
      for (let lr = 0; lr < 9; lr++) {
        colHouse.push((sr + lr) * gridSize + (sc + lc));
      }
      houses.push(colHouse);
    }

    for (let br = 0; br < 3; br++) {
      for (let bc = 0; bc < 3; bc++) {
        const boxHouse: number[] = [];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            boxHouse.push((sr + br * 3 + r) * gridSize + (sc + bc * 3 + c));
          }
        }
        houses.push(boxHouse);
      }
    }
  }

  for (const house of houses) {
    for (let i = 0; i < house.length; i++) {
      const a = house[i];
      for (let j = 0; j < house.length; j++) {
        if (i !== j) {
          peerSets[a].add(house[j]);
        }
      }
    }
  }

  const activeIndices: number[] = [];
  for (let i = 0; i < cellCount; i++) {
    if (activeMask[i]) activeIndices.push(i);
  }

  const peers = peerSets.map((s) => Array.from(s));
  const fullMask = ((1 << maxDigit) - 1) << 1;
  return { config, activeMask, activeIndices, peers, houses, fullMask };
}

const TOPOLOGIES: Record<GameMode, ModeTopology> = {
  classic9: buildStandardTopology(MODE_CONFIGS.classic9),
  grid12: buildStandardTopology(MODE_CONFIGS.grid12),
  grid16: buildStandardTopology(MODE_CONFIGS.grid16),
  samurai: buildSamuraiTopology(MODE_CONFIGS.samurai),
};

export function getModeConfig(mode: GameMode): ModeConfig {
  return MODE_CONFIGS[mode];
}

export function isCellActive(mode: GameMode, index: number): boolean {
  return TOPOLOGIES[mode].activeMask[index] ?? false;
}

export function getDigitsForMode(mode: GameMode): number[] {
  const max = MODE_CONFIGS[mode].maxDigit;
  return Array.from({ length: max }, (_, i) => i + 1);
}

export function formatSymbol(value: number, mode: GameMode, useLetters = true): string {
  if (value <= 0) return '';
  if (useLetters && MODE_CONFIGS[mode].maxDigit > 9 && value >= 10) {
    return String.fromCharCode(65 + (value - 10)); // 10->A .. 16->G
  }
  return String(value);
}

export function createEmptyNotes(mode: GameMode = 'classic9'): number[][] {
  return Array.from({ length: MODE_CONFIGS[mode].cellCount }, () => []);
}

export function cloneNotes(notes: number[][]): number[][] {
  return notes.map((cellNotes) => [...cellNotes]);
}

export function getRow(index: number, mode: GameMode = 'classic9'): number {
  return Math.floor(index / MODE_CONFIGS[mode].gridSize);
}

export function getCol(index: number, mode: GameMode = 'classic9'): number {
  return index % MODE_CONFIGS[mode].gridSize;
}

export function getBox(index: number, mode: GameMode = 'classic9'): number {
  const { gridSize, boxRows, boxCols } = MODE_CONFIGS[mode];
  const row = Math.floor(Math.floor(index / gridSize) / boxRows);
  const col = Math.floor((index % gridSize) / boxCols);
  return row * (gridSize / boxCols) + col;
}

export function isCheckerboardAltBox(index: number, mode: GameMode = 'classic9'): boolean {
  const { gridSize, boxRows, boxCols } = MODE_CONFIGS[mode];
  const boxRow = Math.floor(Math.floor(index / gridSize) / boxRows);
  const boxCol = Math.floor((index % gridSize) / boxCols);
  return (boxRow + boxCol) % 2 === 1;
}

export function getPeerIndices(index: number, mode: GameMode = 'classic9'): number[] {
  return TOPOLOGIES[mode].peers[index] ?? [];
}

export function isSamePeer(a: number, b: number, mode: GameMode = 'classic9'): boolean {
  if (a === b) return false;
  const peers = TOPOLOGIES[mode].peers[a];
  if (!peers) return false;
  return peers.includes(b);
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getCandidateMask(board: number[], index: number, topo: ModeTopology): number {
  let used = 0;
  const peers = topo.peers[index];
  for (let i = 0; i < peers.length; i++) {
    const val = board[peers[i]];
    if (val > 0) {
      used |= 1 << val;
    }
  }
  return (~used) & topo.fullMask;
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
  return Math.clz32(1) - Math.clz32(mask);
}

function findMrvCell(
  board: number[],
  topo: ModeTopology
): { index: number; mask: number } | null {
  let bestIndex = -1;
  let bestMask = 0;
  let bestCount = topo.config.maxDigit + 2;
  const active = topo.activeIndices;

  for (let k = 0; k < active.length; k++) {
    const i = active[k];
    if (board[i] !== 0) continue;
    const mask = getCandidateMask(board, i, topo);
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

function fillBoardMrv(board: number[], topo: ModeTopology): boolean {
  const next = findMrvCell(board, topo);
  if (!next) return true;
  if (next.mask === 0) return false;

  const candidates: number[] = [];
  for (let d = 1; d <= topo.config.maxDigit; d++) {
    if ((next.mask & (1 << d)) !== 0) {
      candidates.push(d);
    }
  }

  for (const digit of shuffle(candidates)) {
    board[next.index] = digit;
    if (fillBoardMrv(board, topo)) {
      return true;
    }
    board[next.index] = 0;
  }

  return false;
}

/**
 * Fast, unbiased generator for rectangular-box Sudoku (9x9, 12x12, 16x16) using
 * canonical shifted seed + validity-preserving band/row/stack/col/symbol permutations.
 */
function generateStandardSolvedBoard(config: ModeConfig): number[] {
  const { gridSize, maxDigit, boxRows, boxCols } = config;
  const symbols = shuffle(Array.from({ length: maxDigit }, (_, i) => i + 1));

  const bandCount = gridSize / boxRows;
  const stackCount = gridSize / boxCols;
  const bandOrder = shuffle(Array.from({ length: bandCount }, (_, i) => i));
  const stackOrder = shuffle(Array.from({ length: stackCount }, (_, i) => i));

  const rowMap: number[] = [];
  for (const band of bandOrder) {
    const inner = shuffle(Array.from({ length: boxRows }, (_, i) => band * boxRows + i));
    rowMap.push(...inner);
  }

  const colMap: number[] = [];
  for (const stack of stackOrder) {
    const inner = shuffle(Array.from({ length: boxCols }, (_, i) => stack * boxCols + i));
    colMap.push(...inner);
  }

  const board = new Array<number>(config.cellCount);
  const transpose = boxRows === boxCols && Math.random() < 0.5;

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const sr = rowMap[r];
      const sc = colMap[c];
      const seedDigitIndex =
        (Math.floor(sr / boxRows) + (sr % boxRows) * boxCols + sc) % gridSize;
      const val = symbols[seedDigitIndex];
      if (transpose) {
        board[c * gridSize + r] = val;
      } else {
        board[r * gridSize + c] = val;
      }
    }
  }

  return board;
}

function generateSamuraiSolvedBoard(): number[] {
  const topo9 = TOPOLOGIES.classic9;
  const topoSamurai = TOPOLOGIES.samurai;
  const board = new Array<number>(topoSamurai.config.cellCount).fill(VOID_CELL);
  for (const idx of topoSamurai.activeIndices) {
    board[idx] = 0;
  }

  // Solve Center grid (origin 6, 6)
  const center = generateStandardSolvedBoard(MODE_CONFIGS.classic9);
  for (let lr = 0; lr < 9; lr++) {
    for (let lc = 0; lc < 9; lc++) {
      board[(6 + lr) * 21 + (6 + lc)] = center[lr * 9 + lc];
    }
  }

  // Solve each of the 4 corner 9x9 grids with its overlapping 3x3 box already locked
  const cornerConfigs: { sr: number; sc: number; overlapLocalR: number; overlapLocalC: number }[] = [
    { sr: 0, sc: 0, overlapLocalR: 6, overlapLocalC: 6 },
    { sr: 0, sc: 12, overlapLocalR: 6, overlapLocalC: 0 },
    { sr: 12, sc: 0, overlapLocalR: 0, overlapLocalC: 6 },
    { sr: 12, sc: 12, overlapLocalR: 0, overlapLocalC: 0 },
  ];

  for (const corner of cornerConfigs) {
    const sub = new Array<number>(81).fill(0);
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        const gr = corner.sr + corner.overlapLocalR + dr;
        const gc = corner.sc + corner.overlapLocalC + dc;
        sub[(corner.overlapLocalR + dr) * 9 + (corner.overlapLocalC + dc)] = board[gr * 21 + gc];
      }
    }

    fillBoardMrv(sub, topo9);

    for (let lr = 0; lr < 9; lr++) {
      for (let lc = 0; lc < 9; lc++) {
        board[(corner.sr + lr) * 21 + (corner.sc + lc)] = sub[lr * 9 + lc];
      }
    }
  }

  return board;
}

export function generateSolvedBoard(mode: GameMode = 'classic9'): number[] {
  if (mode === 'samurai') {
    return generateSamuraiSolvedBoard();
  }
  return generateStandardSolvedBoard(MODE_CONFIGS[mode]);
}

function propagateSingles(board: number[], topo: ModeTopology, maxSteps = 2000): boolean {
  const active = topo.activeIndices;
  let progress = true;
  let steps = 0;

  while (progress && steps < maxSteps) {
    progress = false;
    steps++;

    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (board[i] !== 0) continue;
      const mask = getCandidateMask(board, i, topo);
      if (mask === 0) return false;
      if ((mask & (mask - 1)) === 0) {
        board[i] = singleDigitFromMask(mask);
        progress = true;
      }
    }
  }

  return true;
}

/**
 * Checks whether a puzzle can be solved purely using Naked Singles (and optionally Hidden Singles).
 */
export function canSolveWithSingles(
  puzzle: number[],
  includeHiddenSingles = true,
  mode: GameMode = 'classic9'
): boolean {
  const topo = TOPOLOGIES[mode];
  const working = [...puzzle];
  let progress = true;

  while (progress) {
    progress = false;

    for (let k = 0; k < topo.activeIndices.length; k++) {
      const i = topo.activeIndices[k];
      if (working[i] !== 0) continue;
      const mask = getCandidateMask(working, i, topo);
      if (mask === 0) return false;
      if ((mask & (mask - 1)) === 0) {
        working[i] = singleDigitFromMask(mask);
        progress = true;
      }
    }

    if (progress || !includeHiddenSingles) continue;

    for (let h = 0; h < topo.houses.length; h++) {
      const house = topo.houses[h];
      for (let d = 1; d <= topo.config.maxDigit; d++) {
        const bit = 1 << d;
        let matchIndex = -1;
        let alreadyPlaced = false;

        for (let k = 0; k < house.length; k++) {
          const idx = house[k];
          if (working[idx] === d) {
            alreadyPlaced = true;
            break;
          }
          if (working[idx] === 0 && (getCandidateMask(working, idx, topo) & bit) !== 0) {
            if (matchIndex === -1) {
              matchIndex = idx;
            } else {
              matchIndex = -2;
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

  return topo.activeIndices.every((idx) => working[idx] > 0);
}

/**
 * Counts solutions up to `limit` using singles propagation + MRV backtracking.
 * When `maxNodes` is reached on giant grids, returns `limit` conservatively so
 * ambiguous / slow candidates are skipped rather than slowing down the UI.
 */
export function countSolutions(
  board: number[],
  limit = 2,
  mode: GameMode = 'classic9',
  maxNodes = 25000
): number {
  const topo = TOPOLOGIES[mode];
  const working = [...board];
  let nodes = 0;
  let aborted = false;

  function search(): number {
    if (aborted) return limit;
    nodes++;
    if (nodes > maxNodes) {
      aborted = true;
      return limit;
    }

    const trail: number[] = [];
    let progress = true;

    while (progress) {
      progress = false;
      for (let k = 0; k < topo.activeIndices.length; k++) {
        const i = topo.activeIndices[k];
        if (working[i] !== 0) continue;
        const mask = getCandidateMask(working, i, topo);
        if (mask === 0) {
          for (let t = 0; t < trail.length; t++) working[trail[t]] = 0;
          return 0;
        }
        if ((mask & (mask - 1)) === 0) {
          working[i] = singleDigitFromMask(mask);
          trail.push(i);
          progress = true;
        }
      }
    }

    const next = findMrvCell(working, topo);
    if (!next) {
      for (let t = 0; t < trail.length; t++) working[trail[t]] = 0;
      return 1;
    }
    if (next.mask === 0) {
      for (let t = 0; t < trail.length; t++) working[trail[t]] = 0;
      return 0;
    }

    let total = 0;
    for (let d = 1; d <= topo.config.maxDigit; d++) {
      if ((next.mask & (1 << d)) === 0) continue;
      working[next.index] = d;
      total += search();
      working[next.index] = 0;
      if (total >= limit || aborted) {
        for (let t = 0; t < trail.length; t++) working[trail[t]] = 0;
        return total;
      }
    }

    for (let t = 0; t < trail.length; t++) working[trail[t]] = 0;
    return total;
  }

  return search();
}

function isUniquelySolvableFast(board: number[], topo: ModeTopology): boolean {
  if (topo.config.mode === 'classic9') {
    return countSolutions(board, 2, 'classic9', 25000) === 1;
  }
  // For 12x12, 16x16, and Samurai: check if fast singles + bounded MRV proves uniqueness
  const working = [...board];
  if (!propagateSingles(working, topo, 400)) return false;
  if (topo.activeIndices.every((idx) => working[idx] > 0)) {
    return true; // Fully determined by singles -> strictly unique!
  }
  return countSolutions(working, 2, topo.config.mode, 350) === 1;
}

function buildCandidatePuzzle(difficulty: Difficulty, mode: GameMode): PuzzleData {
  const topo = TOPOLOGIES[mode];
  const config = topo.config;
  const solution = generateSolvedBoard(mode);
  const puzzle = [...solution];
  const { min, max } = config.clueTargets[difficulty];
  const targetClues = min + Math.floor(Math.random() * (max - min + 1));

  // Build symmetric pairs across active indices for balanced boards
  const activeSet = new Set(topo.activeIndices);
  const seen = new Set<number>();
  const pairs: [number, number][] = [];

  for (const idx of shuffle(topo.activeIndices)) {
    if (seen.has(idx)) continue;
    const r = Math.floor(idx / config.gridSize);
    const c = idx % config.gridSize;
    const mirror = (config.gridSize - 1 - r) * config.gridSize + (config.gridSize - 1 - c);

    if (activeSet.has(mirror)) {
      seen.add(idx);
      seen.add(mirror);
      pairs.push([idx, mirror]);
    } else {
      seen.add(idx);
      pairs.push([idx, idx]);
    }
  }

  let clues = config.activeCellCount;

  for (const [a, b] of pairs) {
    if (clues <= targetClues) break;
    if (puzzle[a] <= 0) continue;

    if (a === b) {
      const saved = puzzle[a];
      puzzle[a] = 0;
      if (isUniquelySolvableFast(puzzle, topo)) {
        clues -= 1;
      } else {
        puzzle[a] = saved;
      }
    } else if (clues - 2 >= targetClues) {
      const savedA = puzzle[a];
      const savedB = puzzle[b];
      puzzle[a] = 0;
      puzzle[b] = 0;
      if (isUniquelySolvableFast(puzzle, topo)) {
        clues -= 2;
      } else {
        puzzle[a] = savedA;
        puzzle[b] = savedB;
      }
    }
  }

  if (clues > targetClues) {
    for (const idx of shuffle(topo.activeIndices)) {
      if (clues <= targetClues) break;
      if (puzzle[idx] <= 0) continue;
      const saved = puzzle[idx];
      puzzle[idx] = 0;
      if (isUniquelySolvableFast(puzzle, topo)) {
        clues -= 1;
      } else {
        puzzle[idx] = saved;
      }
    }
  }

  return {
    mode,
    puzzle,
    solution,
    difficulty,
    clues,
  };
}

function matchesDifficultyLogic(puzzle: number[], difficulty: Difficulty, mode: GameMode): boolean {
  if (difficulty === 'easy') {
    return canSolveWithSingles(puzzle, true, mode);
  }
  if (difficulty === 'medium') {
    return !canSolveWithSingles(puzzle, false, mode);
  }
  return !canSolveWithSingles(puzzle, true, mode);
}

export function generatePuzzle(
  difficulty: Difficulty,
  mode: GameMode = 'classic9'
): PuzzleData {
  const maxAttempts = mode === 'classic9' ? 10 : 2;
  let fallback: PuzzleData | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const candidate = buildCandidatePuzzle(difficulty, mode);
    fallback = candidate;
    if (matchesDifficultyLogic(candidate.puzzle, difficulty, mode)) {
      return candidate;
    }
  }

  return fallback!;
}

export function isValidPlacement(
  board: number[],
  index: number,
  digit: number,
  mode: GameMode = 'classic9'
): boolean {
  const topo = TOPOLOGIES[mode];
  if (!topo.activeMask[index]) return false;
  if (digit < 1 || digit > topo.config.maxDigit) return false;
  const peers = topo.peers[index];
  for (let i = 0; i < peers.length; i++) {
    if (board[peers[i]] === digit) return false;
  }
  return true;
}

export function hasConflictAt(
  board: number[],
  index: number,
  mode: GameMode = 'classic9'
): boolean {
  const topo = TOPOLOGIES[mode];
  if (!topo.activeMask[index]) return false;
  const val = board[index];
  if (val <= 0) return false;
  const peers = topo.peers[index];
  for (let i = 0; i < peers.length; i++) {
    if (board[peers[i]] === val) return true;
  }
  return false;
}

export function isBoardSolved(
  board: number[],
  solution: number[],
  mode: GameMode = 'classic9'
): boolean {
  const active = TOPOLOGIES[mode].activeIndices;
  for (let k = 0; k < active.length; k++) {
    const i = active[k];
    if (board[i] <= 0 || board[i] !== solution[i]) return false;
  }
  return true;
}

export function clearPeerNotes(
  notes: number[][],
  index: number,
  digit: number,
  mode: GameMode = 'classic9'
): number[][] {
  const next = cloneNotes(notes);
  next[index] = [];
  const peers = TOPOLOGIES[mode].peers[index] ?? [];
  for (let i = 0; i < peers.length; i++) {
    const peerIdx = peers[i];
    if (next[peerIdx].length > 0) {
      next[peerIdx] = next[peerIdx].filter((n) => n !== digit);
    }
  }
  return next;
}

export function getDigitCounts(
  board: number[],
  solution: number[],
  mode: GameMode = 'classic9'
): Record<number, number> {
  const topo = TOPOLOGIES[mode];
  const counts: Record<number, number> = {};
  for (let d = 1; d <= topo.config.maxDigit; d++) {
    counts[d] = 0;
  }
  for (let k = 0; k < topo.activeIndices.length; k++) {
    const i = topo.activeIndices[k];
    const val = board[i];
    if (val >= 1 && val <= topo.config.maxDigit && val === solution[i]) {
      counts[val] += 1;
    }
  }
  return counts;
}

export function getExpectedDigitTotals(
  solution: number[],
  mode: GameMode = 'classic9'
): Record<number, number> {
  const topo = TOPOLOGIES[mode];
  const totals: Record<number, number> = {};
  for (let d = 1; d <= topo.config.maxDigit; d++) {
    totals[d] = 0;
  }
  for (let k = 0; k < topo.activeIndices.length; k++) {
    const i = topo.activeIndices[k];
    const val = solution[i];
    if (val >= 1 && val <= topo.config.maxDigit) {
      totals[val] += 1;
    }
  }
  return totals;
}

export function pickHintCell(
  board: number[],
  selectedIndex: number | null,
  mode: GameMode = 'classic9'
): number | null {
  const topo = TOPOLOGIES[mode];
  if (selectedIndex !== null && topo.activeMask[selectedIndex] && board[selectedIndex] === 0) {
    return selectedIndex;
  }

  let bestIndex: number | null = null;
  let bestCount = topo.config.maxDigit + 2;

  for (let k = 0; k < topo.activeIndices.length; k++) {
    const i = topo.activeIndices[k];
    if (board[i] !== 0) continue;
    const count = bitCount(getCandidateMask(board, i, topo));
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
  mode: GameMode;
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
  if (!isCellActive(state.mode, selectedCell)) return state;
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
      nextNotes = clearPeerNotes(state.notes, selectedCell, digit, state.mode);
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
    isCompleted: isBoardSolved(nextBoard, state.solution, state.mode),
  };
}

export function applyEraseAction(
  state: GameMoveState,
  selectedCell: number | null,
  maxHistory = 100
): GameMoveState {
  if (state.isCompleted || selectedCell === null) return state;
  if (!isCellActive(state.mode, selectedCell)) return state;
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
  const target = pickHintCell(state.board, selectedCell, state.mode);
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
    ? clearPeerNotes(state.notes, target, digit, state.mode)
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
      isCompleted: isBoardSolved(nextBoard, state.solution, state.mode),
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
