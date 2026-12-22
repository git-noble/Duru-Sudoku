import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { ControlPanel } from '@/components/ControlPanel';
import { DifficultyModal, SettingsModal, VictoryModal } from '@/components/Modals';
import { SudokuBoard } from '@/components/SudokuBoard';
import {
  formatDuration,
  getModeConfig,
  isCellActive,
  type Difficulty,
  type GameMode,
} from '@/engine/sudoku';
import { useSudokuGame } from '@/hooks/useSudokuGame';
import { useI18n } from '@/i18n/I18nContext';
import { getThemePalette } from '@/theme/colors';

export default function SudokuScreen() {
  const { width, height } = useWindowDimensions();
  const systemScheme = useColorScheme();
  const { language, setLanguage, t } = useI18n();
  const game = useSudokuGame();

  const [difficultyModalVisible, setDifficultyModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [victoryModalDismissed, setVictoryModalDismissed] = useState(false);

  const resolvedMode: 'light' | 'dark' =
    game.settings.themePreference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : game.settings.themePreference;
  const theme = getThemePalette(game.settings.colorPalette, resolvedMode);

  // Android Tablet breakpoint: shortest edge >= 600dp; also allow side-by-side in wide split-screen
  const isTablet = Math.min(width, height) >= 600;
  const isLandscape = width > height;
  const isSideBySide = isLandscape && width >= 680;

  const sidePaneWidth = isTablet ? 340 : 288;
  const boardSize = isSideBySide
    ? Math.max(252, Math.floor(Math.min(height - 118, width - sidePaneWidth - 84, 672)))
    : Math.max(
        261,
        Math.floor(Math.min(width - (isTablet ? 64 : 24), height - (isTablet ? 350 : 300), 624))
      );

  // Pause timer when a modal is open
  const anyModalOpen = difficultyModalVisible || settingsModalVisible;
  const { pushModalPause, popModalPause } = game;
  useEffect(() => {
    if (!anyModalOpen) return;
    pushModalPause();
    return () => {
      popModalPause();
    };
  }, [anyModalOpen, pushModalPause, popModalPause]);

  // Keyboard shortcuts for Web preview and Android Tablets with hardware keyboards
  const {
    isPaused,
    mode: gameMode,
    selectedCell,
    enterDigit,
    eraseCell,
    setNotesMode,
    undo,
    selectCell,
  } = game;

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const { gridSize, maxDigit } = getModeConfig(gameMode);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen || isPaused) return;
      const upper = e.key.toUpperCase();

      if (e.key >= '1' && e.key <= '9') {
        enterDigit(Number(e.key));
      } else if (maxDigit > 9 && upper >= 'A' && upper <= 'G') {
        const val = 10 + (upper.charCodeAt(0) - 65);
        if (val <= maxDigit) {
          enterDigit(val);
        }
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        eraseCell();
      } else if (e.key === 'n' || e.key === 'N') {
        setNotesMode((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        const center = Math.floor(gridSize / 2) * gridSize + Math.floor(gridSize / 2);
        const current = selectedCell ?? center;
        let row = Math.floor(current / gridSize);
        let col = current % gridSize;

        for (let step = 0; step < gridSize; step++) {
          if (e.key === 'ArrowUp') row = (row + gridSize - 1) % gridSize;
          if (e.key === 'ArrowDown') row = (row + 1) % gridSize;
          if (e.key === 'ArrowLeft') col = (col + gridSize - 1) % gridSize;
          if (e.key === 'ArrowRight') col = (col + 1) % gridSize;
          const candidate = row * gridSize + col;
          if (isCellActive(gameMode, candidate)) {
            selectCell(candidate);
            break;
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [anyModalOpen, isPaused, gameMode, selectedCell, enterDigit, eraseCell, setNotesMode, undo, selectCell]);

  const handleSelectGame = (level: Difficulty, nextMode: GameMode) => {
    setDifficultyModalVisible(false);
    setVictoryModalDismissed(false);
    game.startNewGame(level, nextMode);
  };

  const handleRestartCurrent = () => {
    setDifficultyModalVisible(false);
    setVictoryModalDismissed(false);
    game.restartCurrentPuzzle();
  };

  const toggleQuickPalette = () => {
    const nextPalette = game.settings.colorPalette === 'classic' ? 'ocean' : 'classic';
    game.updateSettings({ colorPalette: nextPalette });
  };

  if (!game.isReady) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
        <ActivityIndicator size="large" color={theme.accent} />
      </SafeAreaView>
    );
  }

  const statusMetrics = (
    <View
      style={[
        styles.statusBar,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          paddingHorizontal: isTablet ? 14 : 10,
        },
      ]}
    >
      <Pressable
        onPress={() => setDifficultyModalVisible(true)}
        style={[styles.levelPill, { backgroundColor: theme.accentSoft }]}
      >
        <Text numberOfLines={1} style={[styles.levelPillText, { color: theme.badgeText }]}>
          {t.gameModes[game.mode]} • {t.difficulties[game.difficulty]}
        </Text>
        <Ionicons name="chevron-down" size={14} color={theme.badgeText} />
      </Pressable>

      <View style={styles.metricGroup}>
        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{t.mistakes}</Text>
          <Text
            style={[
              styles.metricValue,
              { color: game.mistakes > 0 ? theme.danger : theme.textPrimary },
            ]}
          >
            {game.mistakes}
          </Text>
        </View>

        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{t.hintsUsed}</Text>
          <Text style={[styles.metricValue, { color: theme.textPrimary }]}>{game.hintsUsed}</Text>
        </View>

        <View style={styles.metricItem}>
          <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{t.time}</Text>
          <Text style={[styles.metricValue, { color: theme.textPrimary }]}>
            {formatDuration(game.elapsedSeconds)}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />

      {/* Top Header */}
      <View style={[styles.header, { paddingHorizontal: isTablet ? 28 : 16 }]}>
        <View style={styles.brandCol}>
          <Text style={[styles.brandTitle, { color: theme.textPrimary, fontSize: isTablet ? 28 : 22 }]}>
            {t.appName}
          </Text>
          {isTablet ? (
            <Text style={[styles.brandTagline, { color: theme.textMuted }]}>{t.tagline}</Text>
          ) : null}
        </View>

        <View style={styles.headerActions}>
          {/* Quick Language Switcher */}
          <View
            style={[
              styles.langSwitch,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {(['tr', 'en'] as const).map((code) => {
              const active = language === code;
              return (
                <Pressable
                  key={code}
                  onPress={() => setLanguage(code)}
                  style={[
                    styles.langChip,
                    { backgroundColor: active ? theme.accent : 'transparent' },
                  ]}
                >
                  <Text
                    style={[
                      styles.langChipText,
                      { color: active ? theme.accentText : theme.textSecondary },
                    ]}
                  >
                    {code.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={toggleQuickPalette}
            accessibilityLabel={t.colorPalette}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor:
                  game.settings.colorPalette === 'ocean' ? theme.accentSoft : theme.surface,
                borderColor:
                  game.settings.colorPalette === 'ocean' ? theme.accent : theme.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Ionicons
              name="color-palette-outline"
              size={20}
              color={game.settings.colorPalette === 'ocean' ? theme.accent : theme.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={() => game.setIsPaused((p) => !p)}
            disabled={game.isCompleted}
            accessibilityLabel={game.isPaused ? t.resume : t.pause}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: game.isCompleted ? 0.4 : pressed ? 0.75 : 1,
              },
            ]}
          >
            <Ionicons
              name={game.isPaused ? 'play' : 'pause'}
              size={20}
              color={theme.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={() => setDifficultyModalVisible(true)}
            style={({ pressed }) => [
              styles.newGameBtn,
              { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Ionicons name="add-circle-outline" size={18} color={theme.accentText} />
            <Text style={[styles.newGameBtnText, { color: theme.accentText }]}>
              {t.newGame}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSettingsModalVisible(true)}
            accessibilityLabel={t.settings}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Ionicons name="settings-outline" size={20} color={theme.textPrimary} />
          </Pressable>
        </View>
      </View>

      {/* Main Content Area: Landscape Side-by-Side OR Portrait Scroll-Safe Stacked */}
      {isSideBySide ? (
        <View style={styles.landscapeBody}>
          <View style={styles.boardPane}>
            <SudokuBoard
              mode={game.mode}
              boardSize={boardSize}
              puzzle={game.puzzle}
              solution={game.solution}
              board={game.board}
              notes={game.notes}
              selectedCell={game.selectedCell}
              highlightErrors={game.settings.highlightErrors}
              useLetters={game.settings.useLettersForLargeGrids}
              isPaused={game.isPaused}
              theme={theme}
              onSelectCell={game.selectCell}
              onResume={() => game.setIsPaused(false)}
            />
          </View>

          <ScrollView
            style={{ width: sidePaneWidth, flexGrow: 0, flexShrink: 0, maxHeight: '100%' }}
            contentContainerStyle={styles.sidePane}
            showsVerticalScrollIndicator={false}
          >
            {statusMetrics}
            <ControlPanel
              mode={game.mode}
              layout="side"
              isTablet={isTablet}
              containerWidth={sidePaneWidth}
              notesMode={game.notesMode}
              canUndo={game.canUndo}
              isDisabled={game.isPaused || game.isCompleted}
              useLetters={game.settings.useLettersForLargeGrids}
              digitCounts={game.digitCounts}
              digitTotals={game.digitTotals}
              theme={theme}
              onUndo={game.undo}
              onErase={game.eraseCell}
              onToggleNotes={() => game.setNotesMode((m) => !m)}
              onHint={game.useHint}
              onEnterDigit={game.enterDigit}
            />
          </ScrollView>
        </View>
      ) : (
        <ScrollView
          nestedScrollEnabled
          contentContainerStyle={[
            styles.portraitBody,
            { paddingHorizontal: isTablet ? 28 : 12 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.portraitInner, { maxWidth: Math.max(boardSize + 4, 520) }]}>
            {statusMetrics}
            <View style={styles.portraitBoardWrap}>
              <SudokuBoard
                mode={game.mode}
                boardSize={boardSize}
                puzzle={game.puzzle}
                solution={game.solution}
                board={game.board}
                notes={game.notes}
                selectedCell={game.selectedCell}
                highlightErrors={game.settings.highlightErrors}
                useLetters={game.settings.useLettersForLargeGrids}
                isPaused={game.isPaused}
                theme={theme}
                onSelectCell={game.selectCell}
                onResume={() => game.setIsPaused(false)}
              />
            </View>
            <ControlPanel
              mode={game.mode}
              layout="bottom"
              isTablet={isTablet}
              containerWidth={Math.min(
                width - (isTablet ? 56 : 24),
                Math.max(boardSize + 4, 520)
              )}
              notesMode={game.notesMode}
              canUndo={game.canUndo}
              isDisabled={game.isPaused || game.isCompleted}
              useLetters={game.settings.useLettersForLargeGrids}
              digitCounts={game.digitCounts}
              digitTotals={game.digitTotals}
              theme={theme}
              onUndo={game.undo}
              onErase={game.eraseCell}
              onToggleNotes={() => game.setNotesMode((m) => !m)}
              onHint={game.useHint}
              onEnterDigit={game.enterDigit}
            />
          </View>
        </ScrollView>
      )}

      {/* Modals */}
      {difficultyModalVisible && (
        <DifficultyModal
          visible={difficultyModalVisible}
          currentMode={game.mode}
          currentDifficulty={game.difficulty}
          stats={game.stats}
          theme={theme}
          onSelectGame={handleSelectGame}
          onRestartCurrent={handleRestartCurrent}
          onClose={() => setDifficultyModalVisible(false)}
        />
      )}

      {settingsModalVisible && (
        <SettingsModal
          visible={settingsModalVisible}
          currentMode={game.mode}
          settings={game.settings}
          stats={game.stats}
          theme={theme}
          onUpdateSettings={game.updateSettings}
          onResetStats={game.resetAllStats}
          onClose={() => setSettingsModalVisible(false)}
        />
      )}

      <VictoryModal
        visible={game.isCompleted && !victoryModalDismissed}
        mode={game.mode}
        difficulty={game.difficulty}
        elapsedSeconds={game.elapsedSeconds}
        mistakes={game.mistakes}
        hintsUsed={game.hintsUsed}
        theme={theme}
        onPlayAgain={() => {
          setVictoryModalDismissed(false);
          setDifficultyModalVisible(true);
        }}
        onClose={() => setVictoryModalDismissed(true)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 12,
  },
  brandCol: {
    gap: 2,
  },
  brandTitle: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandTagline: {
    fontSize: 12,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langSwitch: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  langChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },
  langChipText: {
    fontSize: 12,
    fontWeight: '800',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newGameBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  newGameBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  statusBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    gap: 10,
  },
  levelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    flexShrink: 1,
  },
  levelPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  metricGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  metricItem: {
    alignItems: 'flex-end',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  landscapeBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 28,
  },
  boardPane: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidePane: {
    flexGrow: 1,
    gap: 16,
    justifyContent: 'center',
  },
  portraitBody: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingBottom: 16,
  },
  portraitInner: {
    width: '100%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    gap: 10,
  },
  portraitBoardWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
