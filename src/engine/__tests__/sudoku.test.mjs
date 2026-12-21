import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDigitAction,
  applyEraseAction,
  applyHintAction,
  applyUndoAction,
  canSolveWithSingles,
  clearPeerNotes,
  countSolutions,
  createEmptyNotes,
  formatDuration,
  formatSymbol,
  GAME_MODES,
  generatePuzzle,
  generateSolvedBoard,
  getDigitCounts,
  getExpectedDigitTotals,
  getModeConfig,
  hasConflictAt,
  isBoardSolved,
  isCellActive,
  isSamePeer,
  isValidPlacement,
  pickHintCell,
  SAMURAI_ORIGINS,
  VOID_CELL,
} from '../sudoku.ts';
import { TRANSLATIONS } from '../../i18n/translations.ts';
import { getThemePalette, PALETTE_SWATCHES } from '../../theme/colors.ts';
import {
  DEFAULT_SETTINGS,
  parseLegacyStats,
  parseSavedGame,
  parseSettings,
  parseStats,
} from '../../storage/gameParsers.ts';

function isValidStandardGrid(board, mode) {
  const { gridSize, maxDigit, boxRows, boxCols, cellCount } = getModeConfig(mode);
  if (board.length !== cellCount) return false;

  for (let r = 0; r < gridSize; r++) {
    const rowSet = new Set();
    const colSet = new Set();
    for (let c = 0; c < gridSize; c++) {
      const rv = board[r * gridSize + c];
      const cv = board[c * gridSize + r];
      if (rv < 1 || rv > maxDigit || cv < 1 || cv > maxDigit) return false;
      rowSet.add(rv);
      colSet.add(cv);
    }
    if (rowSet.size !== gridSize || colSet.size !== gridSize) return false;
  }

  const bands = gridSize / boxRows;
  const stacks = gridSize / boxCols;
  for (let br = 0; br < bands; br++) {
    for (let bc = 0; bc < stacks; bc++) {
      const boxSet = new Set();
      for (let r = 0; r < boxRows; r++) {
        for (let c = 0; c < boxCols; c++) {
          boxSet.add(board[(br * boxRows + r) * gridSize + (bc * boxCols + c)]);
        }
      }
      if (boxSet.size !== maxDigit) return false;
    }
  }

  return true;
}

function isValidSamuraiGrid(board) {
  if (board.length !== 441) return false;
  let activeCount = 0;
  let voidCount = 0;

  for (let i = 0; i < 441; i++) {
    if (isCellActive('samurai', i)) {
      activeCount++;
      assert.ok(board[i] >= 1 && board[i] <= 9, `Active samurai cell ${i} has ${board[i]}`);
    } else {
      voidCount++;
      assert.equal(board[i], VOID_CELL);
    }
  }
  assert.equal(activeCount, 369);
  assert.equal(voidCount, 72);

  for (const [sr, sc] of SAMURAI_ORIGINS) {
    const sub = new Array(81);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        sub[r * 9 + c] = board[(sr + r) * 21 + (sc + c)];
      }
    }
    assert.equal(isValidStandardGrid(sub, 'classic9'), true);
  }
  return true;
}

function collectKeyPaths(obj, prefix = '') {
  const paths = [];
  for (const [key, val] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      paths.push(...collectKeyPaths(val, next));
    } else {
      assert.equal(typeof val, 'string', `Expected string at ${next}`);
      assert.ok(val.trim().length > 0, `Expected non-empty string at ${next}`);
      paths.push(next);
    }
  }
  return paths.sort();
}

describe('Duru Sudoku v2.0 engine', () => {
  it('generates valid solved boards for 9x9, 12x12, 16x16, and Samurai', () => {
    for (const mode of ['classic9', 'grid12', 'grid16']) {
      assert.equal(isValidStandardGrid(generateSolvedBoard(mode), mode), true);
    }
    assert.equal(isValidSamuraiGrid(generateSolvedBoard('samurai')), true);
  });

  it('generates puzzles across all 4 modes and 3 difficulty levels with unique solutions', () => {
    for (const mode of GAME_MODES) {
      const config = getModeConfig(mode);
      for (const difficulty of ['easy', 'medium', 'hard']) {
        const data = generatePuzzle(difficulty, mode);
        assert.equal(data.mode, mode);
        assert.equal(data.difficulty, difficulty);

        if (mode === 'samurai') {
          assert.equal(isValidSamuraiGrid(data.solution), true);
        } else {
          assert.equal(isValidStandardGrid(data.solution, mode), true);
        }

        let clues = 0;
        for (let i = 0; i < config.cellCount; i++) {
          if (!isCellActive(mode, i)) {
            assert.equal(data.puzzle[i], VOID_CELL);
            continue;
          }
          if (data.puzzle[i] > 0) {
            clues++;
            assert.equal(data.puzzle[i], data.solution[i]);
          }
        }
        assert.equal(data.clues, clues);

        const { min, max } = config.clueTargets[difficulty];
        assert.ok(
          clues >= min && clues <= max,
          `Expected ${mode}/${difficulty} clues in [${min}, ${max}], got ${clues}`
        );

        assert.equal(countSolutions(data.puzzle, 2, mode), 1);

        if (mode === 'classic9' && difficulty === 'easy') {
          assert.equal(canSolveWithSingles(data.puzzle, true, mode), true);
        }
      }
    }
  });

  it('formats symbols cleanly for 12x12 and 16x16 in letter and numeric modes', () => {
    assert.equal(formatSymbol(9, 'grid16', true), '9');
    assert.equal(formatSymbol(10, 'grid16', true), 'A');
    assert.equal(formatSymbol(12, 'grid12', true), 'C');
    assert.equal(formatSymbol(16, 'grid16', true), 'G');
    assert.equal(formatSymbol(10, 'grid16', false), '10');
    assert.equal(formatSymbol(16, 'grid16', false), '16');
    assert.equal(formatSymbol(0, 'grid16', true), '');
  });

  it('detects Samurai overlap peers, void cells, and exact digit totals (41 per digit)', () => {
    const solution = generateSolvedBoard('samurai');
    const totals = getExpectedDigitTotals(solution, 'samurai');
    for (let d = 1; d <= 9; d++) {
      assert.equal(totals[d], 41);
    }

    // Overlap cell (6,6) = index 6*21 + 6 = 132 belongs to both Top-Left and Center grids
    const overlapIdx = 6 * 21 + 6;
    const tlPeer = 0 * 21 + 6; // Top-Left col 6
    const centerPeer = 6 * 21 + 14; // Center row 6
    assert.equal(isSamePeer(overlapIdx, tlPeer, 'samurai'), true);
    assert.equal(isSamePeer(overlapIdx, centerPeer, 'samurai'), true);

    // Void cell (0,9) = index 9 is inactive
    const voidIdx = 9;
    assert.equal(isCellActive('samurai', voidIdx), false);
    assert.equal(isValidPlacement(solution, voidIdx, 5, 'samurai'), false);
  });

  it('detects row/col/box conflicts and full-but-wrong boards across modes', () => {
    for (const mode of ['classic9', 'grid12', 'grid16']) {
      const config = getModeConfig(mode);
      const solution = generateSolvedBoard(mode);
      const board = [...solution];
      const first = board[0];
      board[0] = board[1];
      board[1] = first;

      assert.equal(isBoardSolved(board, solution, mode), false);
      assert.equal(hasConflictAt(board, 0, mode), true);
      assert.equal(isValidPlacement(solution, 0, 0, mode), false);
      assert.equal(isValidPlacement(solution, 0, config.maxDigit + 1, mode), false);
    }
  });

  it('handles moves, hints, notes, and undo across 16x16 and Samurai', () => {
    for (const mode of ['grid16', 'samurai']) {
      const { puzzle, solution } = generatePuzzle('easy', mode);
      const emptyIdx = puzzle.findIndex((v, idx) => isCellActive(mode, idx) && v === 0);
      assert.ok(emptyIdx >= 0);

      const correctDigit = solution[emptyIdx];
      const wrongDigit = (correctDigit % getModeConfig(mode).maxDigit) + 1;

      let state = {
        mode,
        puzzle,
        solution,
        board: [...puzzle],
        notes: createEmptyNotes(mode),
        history: [],
        mistakes: 0,
        hintsUsed: 0,
        isCompleted: false,
      };

      // Void cell in Samurai is ignored cleanly
      if (mode === 'samurai') {
        assert.equal(
          applyDigitAction(state, 9, 1, { notesMode: false, autoClearNotes: true }),
          state
        );
      }

      state = applyDigitAction(state, emptyIdx, wrongDigit, {
        notesMode: false,
        autoClearNotes: true,
      });
      assert.equal(state.mistakes, 1);

      state = applyUndoAction(state);
      assert.equal(state.board[emptyIdx], 0);
      assert.equal(state.mistakes, 1);

      const hinted = applyHintAction(state, emptyIdx, true);
      assert.equal(hinted.targetCell, emptyIdx);
      assert.equal(hinted.nextState.board[emptyIdx], correctDigit);
      assert.equal(hinted.nextState.hintsUsed, 1);

      const afterUndo = applyUndoAction(hinted.nextState);
      assert.equal(afterUndo.board[emptyIdx], 0);
      assert.equal(afterUndo.hintsUsed, 1);

      const erased = applyEraseAction(afterUndo, emptyIdx);
      assert.deepEqual(erased.notes[emptyIdx], []);
    }

    // Hint helper & peer note clearing on 12x12
    const p12 = generatePuzzle('medium', 'grid12');
    const empty12 = p12.puzzle.findIndex((v) => v === 0);
    const notes12 = createEmptyNotes('grid12');
    const row12 = Math.floor(empty12 / 12);
    const peer12 = row12 * 12 + (empty12 % 12 === 0 ? 1 : 0);
    notes12[peer12] = [11, 12];
    const cleared12 = clearPeerNotes(notes12, empty12, 11, 'grid12');
    assert.deepEqual(cleared12[peer12], [12]);
    assert.equal(pickHintCell(p12.solution, 0, 'grid12'), null);

    const solved16 = generateSolvedBoard('grid16');
    const counts16 = getDigitCounts(solved16, solved16, 'grid16');
    assert.equal(Object.keys(counts16).length, 16);
    assert.equal(formatDuration(125), '02:05');
  });

  it('has deep English and Turkish translation parity and valid color palettes', () => {
    const enPaths = collectKeyPaths(TRANSLATIONS.en);
    const trPaths = collectKeyPaths(TRANSLATIONS.tr);
    assert.deepEqual(trPaths, enPaths);
    assert.equal(TRANSLATIONS.en.appName, 'Duru Sudoku');
    assert.equal(TRANSLATIONS.tr.appName, 'Duru Sudoku');
    assert.equal(TRANSLATIONS.tr.gameModes.samurai, 'Samuray');
    assert.equal(TRANSLATIONS.tr.gameModes.grid12, '12×12 Büyük');
    assert.equal(TRANSLATIONS.tr.gameModes.grid16, '16×16 Dev');

    for (const paletteId of ['classic', 'ocean']) {
      assert.equal(PALETTE_SWATCHES[paletteId].length, 3);
      assert.equal(getThemePalette(paletteId, 'light').mode, 'light');
      assert.equal(getThemePalette(paletteId, 'dark').mode, 'dark');
    }
  });

  it('validates AsyncStorage payloads and migrates v1 saved games and stats safely', () => {
    const { puzzle, solution } = generatePuzzle('easy', 'classic9');
    const legacyGameJson = JSON.stringify({
      puzzle,
      solution,
      board: [...puzzle],
      notes: createEmptyNotes('classic9'),
      difficulty: 'easy',
      elapsedSeconds: 42,
      mistakes: 1,
      hintsUsed: 2,
      isCompleted: false,
    });
    const migratedGame = parseSavedGame(legacyGameJson);
    assert.ok(migratedGame !== null);
    assert.equal(migratedGame.mode, 'classic9');
    assert.equal(migratedGame.elapsedSeconds, 42);

    // Reject corrupt note element, invalid mode, negative/NaN fields
    const badNotes = createEmptyNotes('classic9');
    badNotes[0] = null;
    assert.equal(
      parseSavedGame(JSON.stringify({ ...migratedGame, notes: badNotes })),
      null
    );
    assert.equal(
      parseSavedGame(JSON.stringify({ ...migratedGame, mode: 'unknown99' })),
      null
    );
    assert.equal(parseSavedGame('{not-json'), null);

    // Samurai void cell validation
    const sam = generatePuzzle('easy', 'samurai');
    const validSam = parseSavedGame(
      JSON.stringify({
        mode: 'samurai',
        puzzle: sam.puzzle,
        solution: sam.solution,
        board: [...sam.puzzle],
        notes: createEmptyNotes('samurai'),
        difficulty: 'easy',
        elapsedSeconds: -5,
        mistakes: 0,
        hintsUsed: 0,
        isCompleted: false,
      })
    );
    assert.ok(validSam !== null);
    assert.equal(validSam.elapsedSeconds, 0);

    // Corrupt void cell in Samurai should fail
    const badSamPuzzle = [...sam.puzzle];
    badSamPuzzle[9] = 1; // index 9 is void (-1)
    assert.equal(
      parseSavedGame(JSON.stringify({ ...validSam, puzzle: badSamPuzzle })),
      null
    );

    // Settings & Stats sanitization + v1 migration
    assert.deepEqual(parseSettings('["invalid-array"]'), DEFAULT_SETTINGS);
    assert.equal(parseSettings(JSON.stringify({ colorPalette: 'ocean', hapticsEnabled: false })).colorPalette, 'ocean');
    assert.equal(parseSettings(JSON.stringify({ colorPalette: 'neon' })).colorPalette, 'classic');

    const legacyStats = parseLegacyStats(
      JSON.stringify({
        easy: { gamesWon: 3, bestTimeSeconds: 95, currentStreak: 2 },
        hard: { gamesWon: -1, bestTimeSeconds: 'bad', currentStreak: 1 },
      })
    );
    assert.equal(legacyStats.classic9.easy.gamesWon, 3);
    assert.equal(legacyStats.classic9.easy.bestTimeSeconds, 95);
    assert.equal(legacyStats.classic9.hard.gamesWon, 0);
    assert.equal(legacyStats.classic9.hard.bestTimeSeconds, null);

    const corruptV2Stats = parseStats(JSON.stringify({ samurai: 'corrupt' }));
    assert.equal(corruptV2Stats.samurai.easy.gamesWon, 0);
  });
});
