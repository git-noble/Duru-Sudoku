import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDigitAction,
  applyEraseAction,
  applyHintAction,
  applyUndoAction,
  canSolveWithSingles,
  CELL_COUNT,
  clearPeerNotes,
  countSolutions,
  createEmptyNotes,
  formatDuration,
  generatePuzzle,
  generateSolvedBoard,
  getDigitCounts,
  hasConflictAt,
  isBoardSolved,
  isSamePeer,
  isValidPlacement,
  pickHintCell,
} from '../sudoku.ts';
import { TRANSLATIONS } from '../../i18n/translations.ts';
import { getThemePalette, PALETTE_SWATCHES } from '../../theme/colors.ts';

function isValidCompletedGrid(board) {
  if (board.length !== CELL_COUNT) return false;
  for (let r = 0; r < 9; r++) {
    const rowSet = new Set();
    const colSet = new Set();
    for (let c = 0; c < 9; c++) {
      const rv = board[r * 9 + c];
      const cv = board[c * 9 + r];
      if (rv < 1 || rv > 9 || cv < 1 || cv > 9) return false;
      rowSet.add(rv);
      colSet.add(cv);
    }
    if (rowSet.size !== 9 || colSet.size !== 9) return false;
  }

  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const boxSet = new Set();
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          boxSet.add(board[(br * 3 + r) * 9 + (bc * 3 + c)]);
        }
      }
      if (boxSet.size !== 9) return false;
    }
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

describe('Sudoku engine', () => {
  it('generates valid solved 9x9 boards', () => {
    const board = generateSolvedBoard();
    assert.equal(isValidCompletedGrid(board), true);
  });

  it('generates easy, medium, and hard puzzles with unique solutions and expected clue counts across multiple runs', () => {
    const ranges = {
      easy: { min: 40, max: 44 },
      medium: { min: 32, max: 35 },
      hard: { min: 25, max: 28 },
    };

    for (const difficulty of ['easy', 'medium', 'hard']) {
      for (let run = 0; run < 4; run++) {
        const data = generatePuzzle(difficulty);
        assert.equal(data.difficulty, difficulty);
        assert.equal(isValidCompletedGrid(data.solution), true);

        const nonZeroCount = data.puzzle.filter((v) => v !== 0).length;
        assert.equal(data.clues, nonZeroCount);
        assert.ok(
          nonZeroCount >= ranges[difficulty].min && nonZeroCount <= ranges[difficulty].max,
          `Expected ${difficulty} clues in [${ranges[difficulty].min}, ${ranges[difficulty].max}], got ${nonZeroCount}`
        );

        for (let i = 0; i < CELL_COUNT; i++) {
          if (data.puzzle[i] !== 0) {
            assert.equal(data.puzzle[i], data.solution[i]);
          }
        }

        assert.equal(countSolutions(data.puzzle, 2), 1);

        if (difficulty === 'easy') {
          assert.equal(canSolveWithSingles(data.puzzle, true), true);
        }
      }
    }
  });

  it('detects row/col/box conflicts, invalid digits, and full-but-wrong boards', () => {
    const solution = generateSolvedBoard();
    const board = [...solution];
    // Swap two cells in row 0 to make a full 81-cell board that is invalid
    const first = board[0];
    const second = board[1];
    board[0] = second;
    board[1] = first;

    assert.equal(isBoardSolved(board, solution), false);
    assert.equal(hasConflictAt(board, 0), true);
    assert.equal(hasConflictAt(board, 1), true);

    assert.equal(isValidPlacement(solution, 0, 0), false);
    assert.equal(isValidPlacement(solution, 0, 10), false);
    assert.equal(isValidPlacement(solution, 0, -1), false);

    // Same row, col, box peer checks
    assert.equal(isSamePeer(0, 0), false);
    assert.equal(isSamePeer(0, 8), true);
    assert.equal(isSamePeer(0, 72), true);
    assert.equal(isSamePeer(0, 20), true);
    assert.equal(isSamePeer(0, 30), false);
  });

  it('clears peer notes, counts solved digits, and handles hint edge cases', () => {
    const { puzzle, solution } = generatePuzzle('medium');
    const emptyIdx = puzzle.findIndex((v) => v === 0);
    const filledIdx = puzzle.findIndex((v) => v !== 0);
    assert.ok(emptyIdx >= 0 && filledIdx >= 0);

    // Selected empty cell should be chosen first
    assert.equal(pickHintCell(puzzle, emptyIdx), emptyIdx);
    // Selected already-filled cell should pick an empty cell instead
    const fallbackHint = pickHintCell(puzzle, filledIdx);
    assert.ok(fallbackHint !== null && puzzle[fallbackHint] === 0);
    // Full board has no hints left
    assert.equal(pickHintCell(solution, 0), null);

    const digit = solution[emptyIdx];
    const notes = createEmptyNotes();
    const row = Math.floor(emptyIdx / 9);
    const peerIdx = row * 9 + (emptyIdx % 9 === 0 ? 1 : 0);
    notes[peerIdx] = [digit, (digit % 9) + 1];
    const cleared = clearPeerNotes(notes, emptyIdx, digit);
    assert.equal(cleared[peerIdx].includes(digit), false);

    const counts = getDigitCounts(solution, solution);
    for (let d = 1; d <= 9; d++) {
      assert.equal(counts[d], 9);
    }
    assert.equal(formatDuration(0), '00:00');
    assert.equal(formatDuration(65), '01:05');
  });

  it('handles move transitions and undo without erasing mistakes or hintsUsed', () => {
    const { puzzle, solution } = generatePuzzle('easy');
    const emptyIdx = puzzle.findIndex((v) => v === 0);
    const givenIdx = puzzle.findIndex((v) => v !== 0);
    const correctDigit = solution[emptyIdx];
    const wrongDigit = (correctDigit % 9) + 1;

    let state = {
      puzzle,
      solution,
      board: [...puzzle],
      notes: createEmptyNotes(),
      history: [],
      mistakes: 0,
      hintsUsed: 0,
      isCompleted: false,
    };

    // Given cell cannot be modified or erased
    assert.equal(
      applyDigitAction(state, givenIdx, 1, { notesMode: false, autoClearNotes: true }),
      state
    );
    assert.equal(applyEraseAction(state, givenIdx), state);

    // Notes mode adds sorted notes
    state = applyDigitAction(state, emptyIdx, 5, { notesMode: true, autoClearNotes: true });
    state = applyDigitAction(state, emptyIdx, 2, { notesMode: true, autoClearNotes: true });
    assert.deepEqual(state.notes[emptyIdx], [2, 5]);

    // Wrong digit increments mistakes; Undo reverts board & notes but preserves mistakes
    state = applyDigitAction(state, emptyIdx, wrongDigit, {
      notesMode: false,
      autoClearNotes: true,
    });
    assert.equal(state.mistakes, 1);
    assert.equal(state.board[emptyIdx], wrongDigit);

    state = applyUndoAction(state);
    assert.equal(state.board[emptyIdx], 0);
    assert.deepEqual(state.notes[emptyIdx], [2, 5]);
    assert.equal(state.mistakes, 1);

    // Hint fills cell & increments hintsUsed; Undo reverts board but preserves hintsUsed
    const hinted = applyHintAction(state, emptyIdx, true);
    assert.equal(hinted.targetCell, emptyIdx);
    assert.equal(hinted.nextState.board[emptyIdx], correctDigit);
    assert.equal(hinted.nextState.hintsUsed, 1);

    const afterHintUndo = applyUndoAction(hinted.nextState);
    assert.equal(afterHintUndo.board[emptyIdx], 0);
    assert.equal(afterHintUndo.hintsUsed, 1);

    // Erase clears notes
    const afterErase = applyEraseAction(afterHintUndo, emptyIdx);
    assert.deepEqual(afterErase.notes[emptyIdx], []);
  });

  it('has deep English and Turkish translation parity and valid color palettes', () => {
    const enPaths = collectKeyPaths(TRANSLATIONS.en);
    const trPaths = collectKeyPaths(TRANSLATIONS.tr);
    assert.deepEqual(trPaths, enPaths);
    assert.equal(TRANSLATIONS.en.appName, 'Duru Sudoku');
    assert.equal(TRANSLATIONS.tr.appName, 'Duru Sudoku');
    assert.equal(TRANSLATIONS.tr.difficulties.easy, 'Kolay');
    assert.equal(TRANSLATIONS.tr.difficulties.medium, 'Orta');
    assert.equal(TRANSLATIONS.tr.difficulties.hard, 'Zor');
    assert.equal(TRANSLATIONS.tr.paletteOptions.ocean, 'Okyanus Mavisi');

    for (const paletteId of ['classic', 'ocean']) {
      assert.equal(PALETTE_SWATCHES[paletteId].length, 3);
      const light = getThemePalette(paletteId, 'light');
      const dark = getThemePalette(paletteId, 'dark');
      assert.equal(light.mode, 'light');
      assert.equal(dark.mode, 'dark');
      assert.notEqual(light.accent, '');
      assert.notEqual(dark.accent, '');
    }
  });
});
