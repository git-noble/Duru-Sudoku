import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  formatSymbol,
  getDigitsForMode,
  getModeConfig,
  isCellActive,
  isCheckerboardAltBox,
  isSamePeer,
  SAMURAI_ORIGINS,
  type GameMode,
} from '@/engine/sudoku';
import { useI18n } from '@/i18n/I18nContext';
import type { ThemePalette } from '@/theme/colors';

interface SudokuBoardProps {
  mode: GameMode;
  boardSize: number;
  puzzle: number[];
  solution: number[];
  board: number[];
  notes: number[][];
  selectedCell: number | null;
  highlightErrors: boolean;
  useLetters: boolean;
  isPaused: boolean;
  theme: ThemePalette;
  onSelectCell: (index: number) => void;
  onResume: () => void;
}

export function SudokuBoard({
  mode,
  boardSize,
  puzzle,
  solution,
  board,
  notes,
  selectedCell,
  highlightErrors,
  useLetters,
  isPaused,
  theme,
  onSelectCell,
  onResume,
}: SudokuBoardProps) {
  const { t } = useI18n();
  const config = getModeConfig(mode);
  const { gridSize, boxRows, boxCols, maxDigit } = config;
  const isSamurai = mode === 'samurai';

  // Ensure cells remain comfortably tappable even on large 16x16 and 21x21 Samurai grids
  const minCellSize = gridSize >= 16 ? 27 : 30;
  const cellSize = Math.max(minCellSize, Math.floor(boardSize / gridSize));
  const actualBoardSize = cellSize * gridSize;
  const needsScroll = actualBoardSize > boardSize + 4;

  const digitFontSize = Math.max(
    13,
    Math.round(cellSize * (maxDigit > 9 && !useLetters ? 0.45 : 0.55))
  );
  const noteFontSize = Math.max(6.5, Math.round(cellSize * (maxDigit > 9 ? 0.17 : 0.21)));

  const selectedValue = selectedCell !== null ? board[selectedCell] : 0;
  const digits = useMemo(() => getDigitsForMode(mode), [mode]);
  const rows = useMemo(() => Array.from({ length: gridSize }, (_, r) => r), [gridSize]);
  const cols = useMemo(() => Array.from({ length: gridSize }, (_, c) => c), [gridSize]);
  const noteSlotWidth = maxDigit > 9 ? '25%' : '33.333%';
  const noteSlotHeight = maxDigit === 16 ? '25%' : '33.333%';

  const standardBoxCols = useMemo(() => {
    const lines: number[] = [];
    for (let c = boxCols; c < gridSize; c += boxCols) {
      lines.push(c);
    }
    return lines;
  }, [boxCols, gridSize]);

  const standardBoxRows = useMemo(() => {
    const lines: number[] = [];
    for (let r = boxRows; r < gridSize; r += boxRows) {
      lines.push(r);
    }
    return lines;
  }, [boxRows, gridSize]);

  const gridElement = (
    <View
      style={[
        styles.boardFrame,
        isSamurai
          ? {
              width: actualBoardSize,
              height: actualBoardSize,
              borderWidth: 0,
              backgroundColor: 'transparent',
            }
          : {
              width: actualBoardSize + 4,
              height: actualBoardSize + 4,
              borderWidth: 2,
              borderColor: theme.gridOuterBorder,
              backgroundColor: theme.surface,
            },
      ]}
    >
      {rows.map((row) => (
        <View key={row} style={styles.row}>
          {cols.map((col) => {
            const index = row * gridSize + col;

            if (isSamurai && !isCellActive('samurai', index)) {
              return (
                <View
                  key={col}
                  style={{ width: cellSize, height: cellSize, backgroundColor: 'transparent' }}
                />
              );
            }

            const value = board[index] ?? 0;
            const isGiven = (puzzle[index] ?? 0) > 0;
            const isSelected = selectedCell === index;
            const isPeer = selectedCell !== null && isSamePeer(selectedCell, index, mode);
            const isSameDigit =
              selectedValue > 0 && value === selectedValue && selectedCell !== index;
            const isWrong =
              highlightErrors && !isGiven && value > 0 && value !== solution[index];

            const isAltBox = isCheckerboardAltBox(index, mode);

            let backgroundColor = isAltBox ? theme.cellAltBox : theme.cellDefault;
            if (isPeer) backgroundColor = theme.cellPeer;
            if (isSameDigit) backgroundColor = theme.cellSameNumber;
            if (isWrong) backgroundColor = theme.cellError;
            if (isSelected && !isWrong) backgroundColor = theme.cellSelected;
            if (isSelected && isWrong) backgroundColor = theme.danger;

            // Always use uniform integer 1px cell borders on Android/iOS/Web to avoid
            // sub-pixel fractional border dropouts; thick box lines are drawn as solid overlays below.
            const hasRightNeighbor = isSamurai
              ? col < gridSize - 1 && isCellActive('samurai', row * gridSize + (col + 1))
              : col < gridSize - 1;
            const hasBottomNeighbor = isSamurai
              ? row < gridSize - 1 && isCellActive('samurai', (row + 1) * gridSize + col)
              : row < gridSize - 1;

            const textColor =
              isSelected && isWrong
                ? '#FFFFFF'
                : isWrong
                  ? theme.danger
                  : isSelected && theme.mode === 'dark'
                    ? '#FFFFFF'
                    : isGiven
                      ? theme.givenText
                      : theme.userText;

            const cellNotes = notes[index] ?? [];
            const displaySymbol = formatSymbol(value, mode, useLetters);
            const accessibilityText = `${t.cellLabel.row} ${row + 1}, ${t.cellLabel.col} ${col + 1}, ${
              value ? `${t.cellLabel.value} ${displaySymbol}` : t.cellLabel.empty
            }`;

            return (
              <Pressable
                key={col}
                onPress={() => onSelectCell(index)}
                accessibilityRole="button"
                accessibilityLabel={accessibilityText}
                style={[
                  styles.cell,
                  {
                    width: cellSize,
                    height: cellSize,
                    backgroundColor,
                    borderRightWidth: hasRightNeighbor ? 1 : 0,
                    borderBottomWidth: hasBottomNeighbor ? 1 : 0,
                    borderRightColor: theme.gridCellBorder,
                    borderBottomColor: theme.gridCellBorder,
                  },
                ]}
              >
                {isSelected && (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.selectionRing,
                      { borderColor: isWrong ? '#FFFFFF' : theme.cellSelectedRing },
                    ]}
                  />
                )}

                {value > 0 ? (
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[
                      styles.digitText,
                      {
                        fontSize: digitFontSize,
                        color: textColor,
                        fontWeight: isGiven ? '700' : '600',
                      },
                    ]}
                  >
                    {displaySymbol}
                  </Text>
                ) : cellNotes.length > 0 ? (
                  <View style={styles.notesGrid}>
                    {digits.map((d) => (
                      <View
                        key={d}
                        style={[
                          styles.noteSlot,
                          { width: noteSlotWidth, height: noteSlotHeight },
                        ]}
                      >
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          style={[
                            styles.noteText,
                            {
                              fontSize: noteFontSize,
                              color:
                                selectedValue === d
                                  ? theme.accent
                                  : isSelected && theme.mode === 'dark'
                                    ? '#E2E8F0'
                                    : theme.noteText,
                              fontWeight: selectedValue === d ? '700' : '500',
                            },
                          ]}
                        >
                          {cellNotes.includes(d) ? formatSymbol(d, mode, useLetters) : ''}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ))}

      {/* Continuous solid 2px box dividers (and Samurai sub-grid borders) */}
      {isSamurai ? (
        <View pointerEvents="none" style={styles.overlayLayer}>
          {SAMURAI_ORIGINS.map(([sr, sc]) => {
            const subSize = 9 * cellSize;
            const left = sc * cellSize;
            const top = sr * cellSize;
            return (
              <React.Fragment key={`${sr}-${sc}`}>
                <View
                  style={{
                    position: 'absolute',
                    left,
                    top,
                    width: subSize,
                    height: subSize,
                    borderWidth: 2,
                    borderColor: theme.gridOuterBorder,
                  }}
                />
                {[3, 6].map((offset) => (
                  <React.Fragment key={offset}>
                    <View
                      style={{
                        position: 'absolute',
                        left: (sc + offset) * cellSize - 1,
                        top,
                        width: 2,
                        height: subSize,
                        backgroundColor: theme.gridBoxBorder,
                      }}
                    />
                    <View
                      style={{
                        position: 'absolute',
                        left,
                        top: (sr + offset) * cellSize - 1,
                        width: subSize,
                        height: 2,
                        backgroundColor: theme.gridBoxBorder,
                      }}
                    />
                  </React.Fragment>
                ))}
              </React.Fragment>
            );
          })}
        </View>
      ) : (
        <View pointerEvents="none" style={styles.overlayLayer}>
          {standardBoxCols.map((colIndex) => (
            <View
              key={`v-${colIndex}`}
              style={{
                position: 'absolute',
                left: colIndex * cellSize - 1,
                top: 0,
                width: 2,
                height: actualBoardSize,
                backgroundColor: theme.gridBoxBorder,
              }}
            />
          ))}
          {standardBoxRows.map((rowIndex) => (
            <View
              key={`h-${rowIndex}`}
              style={{
                position: 'absolute',
                left: 0,
                top: rowIndex * cellSize - 1,
                width: actualBoardSize,
                height: 2,
                backgroundColor: theme.gridBoxBorder,
              }}
            />
          ))}
        </View>
      )}
    </View>
  );

  return (
    <View
      style={[
        styles.outerWrapper,
        needsScroll
          ? {
              width: Math.min(actualBoardSize + 4, boardSize + 4),
              height: Math.min(actualBoardSize + 4, boardSize + 4),
            }
          : undefined,
      ]}
    >
      {needsScroll ? (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator
          contentContainerStyle={styles.scrollCenter}
        >
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator
            contentContainerStyle={styles.scrollCenter}
          >
            {gridElement}
          </ScrollView>
        </ScrollView>
      ) : (
        gridElement
      )}

      {isPaused && (
        <View
          style={[
            styles.pauseOverlay,
            {
              backgroundColor:
                theme.mode === 'dark' ? 'rgba(6, 19, 38, 0.96)' : 'rgba(245, 247, 250, 0.96)',
            },
          ]}
        >
          <Ionicons name="pause-circle" size={56} color={theme.accent} />
          <Text style={[styles.pauseTitle, { color: theme.textPrimary }]}>{t.pausedTitle}</Text>
          <Text style={[styles.pauseSubtitle, { color: theme.textSecondary }]}>
            {t.pausedSubtitle}
          </Text>
          <Pressable
            onPress={onResume}
            style={({ pressed }) => [
              styles.resumeBtn,
              { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Ionicons name="play" size={20} color={theme.accentText} />
            <Text style={[styles.resumeBtnText, { color: theme.accentText }]}>{t.resume}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardFrame: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  overlayLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  selectionRing: {
    position: 'absolute',
    top: 1,
    right: 1,
    bottom: 1,
    left: 1,
    borderWidth: 2,
    borderRadius: 3,
  },
  digitText: {
    textAlign: 'center',
    includeFontPadding: false,
  },
  notesGrid: {
    width: '90%',
    height: '90%',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  noteSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteText: {
    includeFontPadding: false,
    textAlign: 'center',
  },
  pauseOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  pauseTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 4,
  },
  pauseSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 22,
  },
  resumeBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  resumeBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
