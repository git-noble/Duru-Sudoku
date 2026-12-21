import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DIGITS, getBox, isSamePeer } from '@/engine/sudoku';
import { useI18n } from '@/i18n/I18nContext';
import type { ThemePalette } from '@/theme/colors';

interface SudokuBoardProps {
  boardSize: number;
  puzzle: number[];
  solution: number[];
  board: number[];
  notes: number[][];
  selectedCell: number | null;
  highlightErrors: boolean;
  isPaused: boolean;
  theme: ThemePalette;
  onSelectCell: (index: number) => void;
  onResume: () => void;
}

export function SudokuBoard({
  boardSize,
  puzzle,
  solution,
  board,
  notes,
  selectedCell,
  highlightErrors,
  isPaused,
  theme,
  onSelectCell,
  onResume,
}: SudokuBoardProps) {
  const { t } = useI18n();
  const cellSize = Math.floor(boardSize / 9);
  const actualBoardSize = cellSize * 9;
  const digitFontSize = Math.max(18, Math.round(cellSize * 0.56));
  const noteFontSize = Math.max(8, Math.round(cellSize * 0.21));

  const selectedValue = selectedCell !== null ? board[selectedCell] : 0;

  const rows = useMemo(() => Array.from({ length: 9 }, (_, r) => r), []);
  const cols = useMemo(() => Array.from({ length: 9 }, (_, c) => c), []);

  return (
    <View
      style={[
        styles.boardFrame,
        {
          width: actualBoardSize + 4,
          height: actualBoardSize + 4,
          borderColor: theme.gridOuterBorder,
          backgroundColor: theme.surface,
        },
      ]}
    >
      {rows.map((row) => (
        <View key={row} style={styles.row}>
          {cols.map((col) => {
            const index = row * 9 + col;
            const value = board[index];
            const isGiven = puzzle[index] !== 0;
            const isSelected = selectedCell === index;
            const isPeer = selectedCell !== null && isSamePeer(selectedCell, index);
            const isSameDigit =
              selectedValue !== 0 && value === selectedValue && selectedCell !== index;
            const isWrong =
              highlightErrors && !isGiven && value !== 0 && value !== solution[index];

            const boxIndex = getBox(index);
            const isAltBox = boxIndex % 2 === 1;

            let backgroundColor = isAltBox ? theme.cellAltBox : theme.cellDefault;
            if (isPeer) backgroundColor = theme.cellPeer;
            if (isSameDigit) backgroundColor = theme.cellSameNumber;
            if (isWrong) backgroundColor = theme.cellError;
            if (isSelected && !isWrong) backgroundColor = theme.cellSelected;
            if (isSelected && isWrong) backgroundColor = theme.danger;

            const borderRightWidth = col === 8 ? 0 : col % 3 === 2 ? 2 : 0.75;
            const borderBottomWidth = row === 8 ? 0 : row % 3 === 2 ? 2 : 0.75;
            const borderRightColor =
              col % 3 === 2 ? theme.gridBoxBorder : theme.gridCellBorder;
            const borderBottomColor =
              row % 3 === 2 ? theme.gridBoxBorder : theme.gridCellBorder;

            const textColor = isSelected && isWrong
              ? '#FFFFFF'
              : isWrong
                ? theme.danger
                : isSelected && theme.mode === 'dark'
                  ? '#FFFFFF'
                  : isGiven
                    ? theme.givenText
                    : theme.userText;

            const cellNotes = notes[index];
            const accessibilityText = `${t.cellLabel.row} ${row + 1}, ${t.cellLabel.col} ${col + 1}, ${
              value ? `${t.cellLabel.value} ${value}` : t.cellLabel.empty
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
                    borderRightWidth,
                    borderBottomWidth,
                    borderRightColor,
                    borderBottomColor,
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

                {value !== 0 ? (
                  <Text
                    style={[
                      styles.digitText,
                      {
                        fontSize: digitFontSize,
                        color: textColor,
                        fontWeight: isGiven ? '700' : '600',
                      },
                    ]}
                  >
                    {value}
                  </Text>
                ) : cellNotes.length > 0 ? (
                  <View style={styles.notesGrid}>
                    {DIGITS.map((d) => (
                      <View key={d} style={styles.noteSlot}>
                        <Text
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
                          {cellNotes.includes(d) ? d : ''}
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
  boardFrame: {
    borderWidth: 2,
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
    width: '88%',
    height: '88%',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  noteSlot: {
    width: '33.333%',
    height: '33.333%',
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
