import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDuration, GAME_MODES, type Difficulty, type GameMode } from '@/engine/sudoku';
import { useI18n } from '@/i18n/I18nContext';
import type { AllStats, AppSettings } from '@/storage/gameStorage';
import {
  PALETTE_SWATCHES,
  type ColorPaletteId,
  type ThemePalette,
  type ThemePreference,
} from '@/theme/colors';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const PALETTES: ColorPaletteId[] = ['classic', 'ocean'];

interface DifficultyModalProps {
  visible: boolean;
  currentMode: GameMode;
  currentDifficulty: Difficulty;
  stats: AllStats;
  theme: ThemePalette;
  onSelectGame: (difficulty: Difficulty, mode: GameMode) => void;
  onRestartCurrent: () => void;
  onClose: () => void;
}

export function DifficultyModal({
  visible,
  currentMode,
  currentDifficulty,
  stats,
  theme,
  onSelectGame,
  onRestartCurrent,
  onClose,
}: DifficultyModalProps) {
  const { t } = useI18n();
  const [selectedMode, setSelectedMode] = useState<GameMode>(currentMode);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            styles.settingsCard,
            { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
              {t.chooseDifficulty}
            </Text>
            <Pressable onPress={onClose} style={styles.closeIconBtn} accessibilityLabel={t.close}>
              <Ionicons name="close" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.settingsBody}>
            {/* Board Mode Selector */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                {t.chooseMode}
              </Text>
              <View style={styles.modeGrid}>
                {GAME_MODES.map((m) => {
                  const active = m === selectedMode;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setSelectedMode(m)}
                      style={({ pressed }) => [
                        styles.modeCard,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surfaceAlt,
                          borderColor: active ? theme.accent : theme.border,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.modeName,
                          { color: active ? theme.accent : theme.textPrimary },
                        ]}
                      >
                        {t.gameModes[m]}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[styles.modeDesc, { color: theme.textSecondary }]}
                      >
                        {t.gameModeDescriptions[m]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Difficulty Cards */}
            <View style={styles.difficultyList}>
              {DIFFICULTIES.map((level) => {
                const isCurrent = selectedMode === currentMode && level === currentDifficulty;
                const levelStats = stats[selectedMode][level];
                return (
                  <Pressable
                    key={level}
                    onPress={() => onSelectGame(level, selectedMode)}
                    style={({ pressed }) => [
                      styles.difficultyCard,
                      {
                        backgroundColor: isCurrent ? theme.accentSoft : theme.surfaceAlt,
                        borderColor: isCurrent ? theme.accent : theme.border,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <View style={styles.difficultyTextCol}>
                      <Text style={[styles.difficultyName, { color: theme.textPrimary }]}>
                        {t.difficulties[level]}
                      </Text>
                      <Text style={[styles.difficultyDesc, { color: theme.textSecondary }]}>
                        {t.difficultyDescriptions[selectedMode][level]}
                      </Text>
                    </View>
                    <View style={styles.difficultyMetaCol}>
                      <Text style={[styles.difficultyBest, { color: theme.accent }]}>
                        {levelStats.bestTimeSeconds !== null
                          ? formatDuration(levelStats.bestTimeSeconds)
                          : t.noBestTime}
                      </Text>
                      <Text style={[styles.difficultyWon, { color: theme.textMuted }]}>
                        {levelStats.gamesWon} {t.gamesWon}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={onRestartCurrent}
              style={({ pressed }) => [
                styles.secondaryBtn,
                { borderColor: theme.border, backgroundColor: theme.surface, opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <Ionicons name="refresh" size={18} color={theme.textPrimary} />
              <Text style={[styles.secondaryBtnText, { color: theme.textPrimary }]}>
                {t.restartPuzzle}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

interface SettingsModalProps {
  visible: boolean;
  currentMode: GameMode;
  settings: AppSettings;
  stats: AllStats;
  theme: ThemePalette;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetStats: () => Promise<void>;
  onClose: () => void;
}

export function SettingsModal({
  visible,
  currentMode,
  settings,
  stats,
  theme,
  onUpdateSettings,
  onResetStats,
  onClose,
}: SettingsModalProps) {
  const { language, setLanguage, t } = useI18n();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [statsMode, setStatsMode] = useState<GameMode>(currentMode);

  const themeOptions: ThemePreference[] = ['system', 'light', 'dark'];

  const handleClose = () => {
    setConfirmingReset(false);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            styles.settingsCard,
            { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>{t.settings}</Text>
            <Pressable
              onPress={handleClose}
              style={styles.closeIconBtn}
              accessibilityLabel={t.close}
            >
              <Ionicons name="close" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.settingsBody}>
            {/* Language */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                {t.language}
              </Text>
              <View style={styles.segmentedRow}>
                {(
                  [
                    { code: 'tr', label: 'Türkçe' },
                    { code: 'en', label: 'English' },
                  ] as const
                ).map((item) => {
                  const active = language === item.code;
                  return (
                    <Pressable
                      key={item.code}
                      onPress={() => setLanguage(item.code)}
                      style={[
                        styles.segmentedBtn,
                        {
                          backgroundColor: active ? theme.accent : theme.surfaceAlt,
                          borderColor: active ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.segmentedText,
                          { color: active ? theme.accentText : theme.textPrimary },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Color Palette */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                {t.colorPalette}
              </Text>
              <View style={styles.segmentedRow}>
                {PALETTES.map((paletteId) => {
                  const active = settings.colorPalette === paletteId;
                  const swatches = PALETTE_SWATCHES[paletteId];
                  return (
                    <Pressable
                      key={paletteId}
                      onPress={() => onUpdateSettings({ colorPalette: paletteId })}
                      style={[
                        styles.paletteBtn,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surfaceAlt,
                          borderColor: active ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <View style={styles.swatchRow}>
                        {swatches.map((hex) => (
                          <View
                            key={hex}
                            style={[
                              styles.swatchDot,
                              { backgroundColor: hex, borderColor: theme.border },
                            ]}
                          />
                        ))}
                      </View>
                      <Text
                        style={[
                          styles.segmentedText,
                          { color: active ? theme.accent : theme.textPrimary },
                        ]}
                      >
                        {t.paletteOptions[paletteId]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Appearance */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>{t.theme}</Text>
              <View style={styles.segmentedRow}>
                {themeOptions.map((opt) => {
                  const active = settings.themePreference === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => onUpdateSettings({ themePreference: opt })}
                      style={[
                        styles.segmentedBtn,
                        {
                          backgroundColor: active ? theme.accent : theme.surfaceAlt,
                          borderColor: active ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.segmentedText,
                          { color: active ? theme.accentText : theme.textPrimary },
                        ]}
                      >
                        {t.themeOptions[opt]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Toggles */}
            <View style={[styles.toggleGroup, { borderColor: theme.border }]}>
              <SettingToggleRow
                title={t.highlightErrors}
                description={t.highlightErrorsDesc}
                value={settings.highlightErrors}
                theme={theme}
                onValueChange={(v) => onUpdateSettings({ highlightErrors: v })}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <SettingToggleRow
                title={t.autoClearNotes}
                description={t.autoClearNotesDesc}
                value={settings.autoClearNotes}
                theme={theme}
                onValueChange={(v) => onUpdateSettings({ autoClearNotes: v })}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <SettingToggleRow
                title={t.useLetters}
                description={t.useLettersDesc}
                value={settings.useLettersForLargeGrids}
                theme={theme}
                onValueChange={(v) => onUpdateSettings({ useLettersForLargeGrids: v })}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <SettingToggleRow
                title={t.haptics}
                description={t.hapticsDesc}
                value={settings.hapticsEnabled}
                theme={theme}
                onValueChange={(v) => onUpdateSettings({ hapticsEnabled: v })}
              />
            </View>

            {/* Stats */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>{t.stats}</Text>
              <View style={styles.statsModeRow}>
                {GAME_MODES.map((m) => {
                  const active = m === statsMode;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setStatsMode(m)}
                      style={[
                        styles.statsModeTab,
                        {
                          backgroundColor: active ? theme.accent : theme.surfaceAlt,
                          borderColor: active ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.statsModeTabText,
                          { color: active ? theme.accentText : theme.textSecondary },
                        ]}
                      >
                        {t.gameModes[m]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.statsGrid}>
                {DIFFICULTIES.map((level) => (
                  <View
                    key={level}
                    style={[
                      styles.statBox,
                      { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.statLevel, { color: theme.accent }]}>
                      {t.difficulties[level]}
                    </Text>
                    <Text style={[styles.statLine, { color: theme.textPrimary }]}>
                      {t.gamesWon}: {stats[statsMode][level].gamesWon}
                    </Text>
                    <Text style={[styles.statLine, { color: theme.textSecondary }]}>
                      {t.bestTime}:{' '}
                      {stats[statsMode][level].bestTimeSeconds !== null
                        ? formatDuration(stats[statsMode][level].bestTimeSeconds)
                        : t.noBestTime}
                    </Text>
                    <Text style={[styles.statLine, { color: theme.textSecondary }]}>
                      {t.currentStreak}: {stats[statsMode][level].currentStreak}
                    </Text>
                  </View>
                ))}
              </View>

              {!confirmingReset ? (
                <Pressable
                  onPress={() => setConfirmingReset(true)}
                  style={[styles.resetBtn, { borderColor: theme.border }]}
                >
                  <Text style={[styles.resetBtnText, { color: theme.danger }]}>{t.resetStats}</Text>
                </Pressable>
              ) : (
                <View
                  style={[
                    styles.confirmBox,
                    { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
                  ]}
                >
                  <Text style={[styles.confirmText, { color: theme.textPrimary }]}>
                    {t.resetStatsConfirm}
                  </Text>
                  <View style={styles.confirmActions}>
                    <Pressable
                      onPress={() => setConfirmingReset(false)}
                      style={[styles.confirmActionBtn, { backgroundColor: theme.surface }]}
                    >
                      <Text style={{ color: theme.textPrimary, fontWeight: '600' }}>
                        {t.cancel}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={async () => {
                        await onResetStats();
                        setConfirmingReset(false);
                      }}
                      style={[styles.confirmActionBtn, { backgroundColor: theme.danger }]}
                    >
                      <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>{t.confirm}</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>

            {/* Ad-free badge */}
            <View
              style={[
                styles.adFreeBanner,
                { backgroundColor: theme.successSoft, borderColor: theme.success },
              ]}
            >
              <Ionicons name="shield-checkmark" size={20} color={theme.success} />
              <Text style={[styles.adFreeText, { color: theme.textPrimary }]}>
                {t.adFreeNotice}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function SettingToggleRow({
  title,
  description,
  value,
  theme,
  onValueChange,
}: {
  title: string;
  description: string;
  value: boolean;
  theme: ThemePalette;
  onValueChange: (val: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleTextCol}>
        <Text style={[styles.toggleTitle, { color: theme.textPrimary }]}>{title}</Text>
        <Text style={[styles.toggleDesc, { color: theme.textMuted }]}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.border, true: theme.accent }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

interface VictoryModalProps {
  visible: boolean;
  mode: GameMode;
  difficulty: Difficulty;
  elapsedSeconds: number;
  mistakes: number;
  hintsUsed: number;
  theme: ThemePalette;
  onPlayAgain: () => void;
  onClose: () => void;
}

export function VictoryModal({
  visible,
  mode,
  difficulty,
  elapsedSeconds,
  mistakes,
  hintsUsed,
  theme,
  onPlayAgain,
  onClose,
}: VictoryModalProps) {
  const { t } = useI18n();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            styles.victoryCard,
            { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
          ]}
        >
          <View style={[styles.trophyCircle, { backgroundColor: theme.successSoft }]}>
            <Ionicons name="trophy" size={44} color={theme.success} />
          </View>
          <Text style={[styles.victoryTitle, { color: theme.textPrimary }]}>{t.puzzleSolved}</Text>
          <Text style={[styles.victorySubtitle, { color: theme.textSecondary }]}>
            {t.congratulations}
          </Text>

          <View
            style={[
              styles.victoryStatsBox,
              { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
            ]}
          >
            <VictoryMetric
              label={`${t.gameModes[mode]} • ${t.difficulties[difficulty]}`}
              value={formatDuration(elapsedSeconds)}
              sublabel={t.time}
              theme={theme}
            />
            <VictoryMetric
              label={t.mistakes}
              value={String(mistakes)}
              theme={theme}
            />
            <VictoryMetric
              label={t.hintsUsed}
              value={String(hintsUsed)}
              theme={theme}
            />
          </View>

          <View style={styles.victoryActions}>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.secondaryBtn,
                styles.victoryBtnFlex,
                { borderColor: theme.border, backgroundColor: theme.surface, opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <Text style={[styles.secondaryBtnText, { color: theme.textPrimary }]}>{t.close}</Text>
            </Pressable>
            <Pressable
              onPress={onPlayAgain}
              style={({ pressed }) => [
                styles.primaryBtn,
                styles.victoryBtnFlex,
                { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={[styles.primaryBtnText, { color: theme.accentText }]}>
                {t.playAgain}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function VictoryMetric({
  label,
  value,
  sublabel,
  theme,
}: {
  label: string;
  value: string;
  sublabel?: string;
  theme: ThemePalette;
}) {
  return (
    <View style={styles.victoryMetric}>
      <Text style={[styles.victoryMetricValue, { color: theme.textPrimary }]}>{value}</Text>
      <Text style={[styles.victoryMetricLabel, { color: theme.textSecondary }]}>
        {sublabel ? `${label} • ${sublabel}` : label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 540,
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    gap: 16,
  },
  settingsCard: {
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  closeIconBtn: {
    padding: 4,
  },
  modeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modeCard: {
    width: '48%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 2,
  },
  modeName: {
    fontSize: 15,
    fontWeight: '700',
  },
  modeDesc: {
    fontSize: 11,
  },
  difficultyList: {
    gap: 10,
  },
  difficultyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  difficultyTextCol: {
    flex: 1,
    gap: 3,
    paddingRight: 12,
  },
  difficultyName: {
    fontSize: 18,
    fontWeight: '700',
  },
  difficultyDesc: {
    fontSize: 13,
  },
  difficultyMetaCol: {
    alignItems: 'flex-end',
    gap: 2,
  },
  difficultyBest: {
    fontSize: 16,
    fontWeight: '700',
  },
  difficultyWon: {
    fontSize: 12,
  },
  settingsBody: {
    gap: 16,
    paddingBottom: 8,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentedBtn: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  paletteBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  swatchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  segmentedText: {
    fontSize: 14,
    fontWeight: '700',
  },
  toggleGroup: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  toggleTextCol: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  toggleDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  divider: {
    height: 1,
  },
  statsModeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  statsModeTab: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  statsModeTabText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  statLevel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLine: {
    fontSize: 12,
    fontWeight: '500',
  },
  resetBtn: {
    marginTop: 4,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  confirmBox: {
    marginTop: 4,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  confirmText: {
    fontSize: 13,
    fontWeight: '600',
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
  },
  confirmActionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  adFreeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  adFreeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  victoryCard: {
    alignItems: 'center',
  },
  trophyCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  victoryTitle: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  victorySubtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
  victoryStatsBox: {
    width: '100%',
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  victoryMetric: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  victoryMetricValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  victoryMetricLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  victoryActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
  },
  victoryBtnFlex: {
    flex: 1,
  },
  primaryBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
