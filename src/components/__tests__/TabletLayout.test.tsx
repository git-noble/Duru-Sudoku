import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { ControlPanel } from '@/components/ControlPanel';
import { SudokuBoard } from '@/components/SudokuBoard';
import { createEmptyNotes, generatePuzzle } from '@/engine/sudoku';
import { I18nProvider } from '@/i18n/I18nContext';
import { DARK_THEME, LIGHT_THEME, OCEAN_DARK_THEME, OCEAN_LIGHT_THEME } from '@/theme/colors';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

jest.mock('@expo/vector-icons', () => {
  const { createElement } = jest.requireActual('react') as typeof import('react');
  const { Text } = jest.requireActual('react-native') as typeof import('react-native');
  return {
    Ionicons: ({ name }: { name: string }) => createElement(Text, null, name),
  };
});

function collectAllNodes(tree: any): any[] {
  if (!tree) return [];
  if (Array.isArray(tree)) {
    return tree.flatMap(collectAllNodes);
  }
  const children = Array.isArray(tree.children) ? tree.children.flatMap(collectAllNodes) : [];
  return [tree, ...children];
}

function assertIntegerBordersOnly(tree: any) {
  const nodes = collectAllNodes(tree);
  const borderKeys = [
    'borderWidth',
    'borderTopWidth',
    'borderRightWidth',
    'borderBottomWidth',
    'borderLeftWidth',
  ] as const;

  for (const node of nodes) {
    const style = StyleSheet.flatten(node?.props?.style);
    if (!style) continue;
    for (const key of borderKeys) {
      const val = style[key];
      if (typeof val === 'number') {
        expect(Number.isInteger(val)).toBe(true);
      }
    }
  }
}

function makeCountsAndTotals(maxDigit: number, totalPerDigit: number) {
  const counts: Record<number, number> = {};
  const totals: Record<number, number> = {};
  for (let d = 1; d <= maxDigit; d++) {
    counts[d] = 0;
    totals[d] = totalPerDigit;
  }
  return { counts, totals };
}

describe('Tablet UI layout & grid regression tests', () => {
  it('renders all 9 digits in portrait tablet bottom pad without horizontal overflow', async () => {
    const onEnterDigit = jest.fn();
    const { counts, totals } = makeCountsAndTotals(9, 9);

    const { getByLabelText, toJSON } = await render(
      <I18nProvider>
        <ControlPanel
          mode="classic9"
          layout="bottom"
          isTablet={true}
          containerWidth={625}
          notesMode={false}
          canUndo={false}
          isDisabled={false}
          useLetters={true}
          digitCounts={counts}
          digitTotals={totals}
          theme={LIGHT_THEME}
          onUndo={jest.fn()}
          onErase={jest.fn()}
          onToggleNotes={jest.fn()}
          onHint={jest.fn()}
          onEnterDigit={onEnterDigit}
        />
      </I18nProvider>
    );

    for (let d = 1; d <= 9; d++) {
      const btn = getByLabelText(String(d));
      expect(StyleSheet.flatten(btn.props.style).width).toBe('10.1%');
    }

    await fireEvent.press(getByLabelText('8'));
    await fireEvent.press(getByLabelText('9'));
    expect(onEnterDigit).toHaveBeenNthCalledWith(1, 8);
    expect(onEnterDigit).toHaveBeenNthCalledWith(2, 9);

    const nodes = collectAllNodes(toJSON());
    const padContainer = nodes.find((n) => {
      const s = StyleSheet.flatten(n?.props?.style);
      return (
        s &&
        s.flexWrap === 'wrap' &&
        s.width === '100%' &&
        s.justifyContent === 'space-between'
      );
    });
    expect(padContainer).toBeTruthy();
  });

  it('renders all 12x12 and 16x16 symbols in tablet portrait, narrow split-screen, and side panel', async () => {
    const { counts: c12, totals: t12 } = makeCountsAndTotals(12, 12);
    const { getByLabelText: get12Tablet } = await render(
      <I18nProvider>
        <ControlPanel
          mode="grid12"
          layout="bottom"
          isTablet={true}
          containerWidth={624}
          notesMode={false}
          canUndo={false}
          isDisabled={false}
          useLetters={true}
          digitCounts={c12}
          digitTotals={t12}
          theme={LIGHT_THEME}
          onUndo={jest.fn()}
          onErase={jest.fn()}
          onToggleNotes={jest.fn()}
          onHint={jest.fn()}
          onEnterDigit={jest.fn()}
        />
      </I18nProvider>
    );

    for (const sym of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C']) {
      expect(StyleSheet.flatten(get12Tablet(sym).props.style).width).toBe('15.4%');
    }

    const { getByLabelText: get12Narrow } = await render(
      <I18nProvider>
        <ControlPanel
          mode="grid12"
          layout="bottom"
          isTablet={false}
          containerWidth={360}
          notesMode={false}
          canUndo={false}
          isDisabled={false}
          useLetters={false}
          digitCounts={c12}
          digitTotals={t12}
          theme={DARK_THEME}
          onUndo={jest.fn()}
          onErase={jest.fn()}
          onToggleNotes={jest.fn()}
          onHint={jest.fn()}
          onEnterDigit={jest.fn()}
        />
      </I18nProvider>
    );

    for (const sym of ['10', '11', '12']) {
      expect(StyleSheet.flatten(get12Narrow(sym).props.style).width).toBe('23.2%');
    }

    const { counts: c16, totals: t16 } = makeCountsAndTotals(16, 16);
    const { getByLabelText: get16Bottom } = await render(
      <I18nProvider>
        <ControlPanel
          mode="grid16"
          layout="bottom"
          isTablet={true}
          containerWidth={624}
          notesMode={false}
          canUndo={false}
          isDisabled={false}
          useLetters={true}
          digitCounts={c16}
          digitTotals={t16}
          theme={OCEAN_DARK_THEME}
          onUndo={jest.fn()}
          onErase={jest.fn()}
          onToggleNotes={jest.fn()}
          onHint={jest.fn()}
          onEnterDigit={jest.fn()}
        />
      </I18nProvider>
    );

    for (const sym of ['1', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G']) {
      expect(StyleSheet.flatten(get16Bottom(sym).props.style).width).toBe('11.4%');
    }

    const { getByLabelText: get16Side } = await render(
      <I18nProvider>
        <ControlPanel
          mode="grid16"
          layout="side"
          isTablet={false}
          containerWidth={288}
          notesMode={false}
          canUndo={false}
          isDisabled={false}
          useLetters={false}
          digitCounts={c16}
          digitTotals={t16}
          theme={OCEAN_LIGHT_THEME}
          onUndo={jest.fn()}
          onErase={jest.fn()}
          onToggleNotes={jest.fn()}
          onHint={jest.fn()}
          onEnterDigit={jest.fn()}
        />
      </I18nProvider>
    );

    for (const sym of ['10', '16']) {
      expect(StyleSheet.flatten(get16Side(sym).props.style).width).toBe('22.5%');
    }
  });

  it('uses integer 1px/2px grid borders, continuous box divider overlays, and safe scroll bounds across all modes', async () => {
    const onSelectCell = jest.fn();

    for (const mode of ['classic9', 'grid12', 'grid16', 'samurai'] as const) {
      const { puzzle, solution } = generatePuzzle('easy', mode);
      const { toJSON } = await render(
        <I18nProvider>
          <SudokuBoard
            mode={mode}
            boardSize={600}
            puzzle={puzzle}
            solution={solution}
            board={[...puzzle]}
            notes={createEmptyNotes(mode)}
            selectedCell={0}
            highlightErrors={true}
            useLetters={true}
            isPaused={false}
            theme={OCEAN_LIGHT_THEME}
            onSelectCell={onSelectCell}
            onResume={jest.fn()}
          />
        </I18nProvider>
      );

      const tree = toJSON();
      assertIntegerBordersOnly(tree);

      const nodes = collectAllNodes(tree);
      const boxLines = nodes.filter((n) => {
        const s = StyleSheet.flatten(n?.props?.style);
        return (
          s &&
          s.position === 'absolute' &&
          (s.width === 2 || s.height === 2) &&
          s.backgroundColor === OCEAN_LIGHT_THEME.gridBoxBorder
        );
      });

      if (mode === 'classic9') {
        expect(boxLines.length).toBe(4);
      } else if (mode === 'grid12') {
        expect(boxLines.length).toBe(5);
      } else if (mode === 'grid16') {
        expect(boxLines.length).toBe(6);
      } else {
        expect(boxLines.length).toBe(20);
      }
    }

    // Verify Samurai & 16x16 nested scroll containers on smaller portrait viewports
    const sam = generatePuzzle('easy', 'samurai');
    const { toJSON: samJson } = await render(
      <I18nProvider>
        <SudokuBoard
          mode="samurai"
          boardSize={420}
          puzzle={sam.puzzle}
          solution={sam.solution}
          board={[...sam.puzzle]}
          notes={createEmptyNotes('samurai')}
          selectedCell={0}
          highlightErrors={true}
          useLetters={true}
          isPaused={false}
          theme={LIGHT_THEME}
          onSelectCell={jest.fn()}
          onResume={jest.fn()}
        />
      </I18nProvider>
    );

    const samNodes = collectAllNodes(samJson());
    const outerWrapper = samNodes[0];
    const outerStyle = StyleSheet.flatten(outerWrapper?.props?.style);
    expect(outerStyle.width).toBe(424);
    expect(outerStyle.height).toBe(424);
  });
});
