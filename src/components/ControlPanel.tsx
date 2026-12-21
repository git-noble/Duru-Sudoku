import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DIGITS } from '@/engine/sudoku';
import { useI18n } from '@/i18n/I18nContext';
import type { ThemePalette } from '@/theme/colors';

interface ControlPanelProps {
  layout: 'side' | 'bottom';
  isTablet: boolean;
  containerWidth?: number;
  notesMode: boolean;
  canUndo: boolean;
  isDisabled: boolean;
  digitCounts: Record<number, number>;
  theme: ThemePalette;
  onUndo: () => void;
  onErase: () => void;
  onToggleNotes: () => void;
  onHint: () => void;
  onEnterDigit: (digit: number) => void;
}

export function ControlPanel({
  layout,
  isTablet,
  containerWidth = 600,
  notesMode,
  canUndo,
  isDisabled,
  digitCounts,
  theme,
  onUndo,
  onErase,
  onToggleNotes,
  onHint,
  onEnterDigit,
}: ControlPanelProps) {
  const { t } = useI18n();
  const isSide = layout === 'side';
  const wrapBottomPad = !isSide && containerWidth < 440;

  return (
    <View style={[styles.container, isSide ? styles.containerSide : styles.containerBottom]}>
      <View style={styles.actionsRow}>
        <ActionButton
          icon="arrow-undo-outline"
          label={t.undo}
          disabled={isDisabled || !canUndo}
          theme={theme}
          compact={!isTablet}
          onPress={onUndo}
        />
        <ActionButton
          icon="backspace-outline"
          label={t.erase}
          disabled={isDisabled}
          theme={theme}
          compact={!isTablet}
          onPress={onErase}
        />
        <ActionButton
          icon={notesMode ? 'pencil' : 'pencil-outline'}
          label={t.notes}
          badge={notesMode ? t.notesOn : t.notesOff}
          active={notesMode}
          disabled={isDisabled}
          theme={theme}
          compact={!isTablet}
          onPress={onToggleNotes}
        />
        <ActionButton
          icon="bulb-outline"
          label={t.hint}
          disabled={isDisabled}
          theme={theme}
          compact={!isTablet}
          onPress={onHint}
        />
      </View>

      {isSide ? (
        <View style={styles.padGrid}>
          {DIGITS.map((digit) => {
            const remaining = Math.max(0, 9 - (digitCounts[digit] ?? 0));
            const completed = remaining === 0;
            return (
              <Pressable
                key={digit}
                disabled={isDisabled || completed}
                onPress={() => onEnterDigit(digit)}
                accessibilityRole="button"
                accessibilityLabel={`${digit}`}
                style={({ pressed }) => [
                  styles.padCellSide,
                  {
                    backgroundColor: completed ? theme.surfaceAlt : theme.surface,
                    borderColor: theme.border,
                    opacity: isDisabled ? 0.5 : completed ? 0.42 : pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.padDigitSide,
                    { color: completed ? theme.textMuted : theme.accent },
                  ]}
                >
                  {digit}
                </Text>
                <Text style={[styles.padCount, { color: theme.textMuted }]}>{remaining}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={wrapBottomPad ? styles.padWrapBottom : styles.padRowBottom}>
          {DIGITS.map((digit) => {
            const remaining = Math.max(0, 9 - (digitCounts[digit] ?? 0));
            const completed = remaining === 0;
            return (
              <Pressable
                key={digit}
                disabled={isDisabled || completed}
                onPress={() => onEnterDigit(digit)}
                accessibilityRole="button"
                accessibilityLabel={`${digit}`}
                style={({ pressed }) => [
                  wrapBottomPad ? styles.padCellWrap : styles.padCellBottom,
                  {
                    height: isTablet ? 74 : 54,
                    backgroundColor: completed ? theme.surfaceAlt : theme.surface,
                    borderColor: theme.border,
                    opacity: isDisabled ? 0.5 : completed ? 0.42 : pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.padDigitBottom,
                    {
                      fontSize: isTablet ? 28 : 22,
                      color: completed ? theme.textMuted : theme.accent,
                    },
                  ]}
                >
                  {digit}
                </Text>
                <Text style={[styles.padCount, { color: theme.textMuted }]}>{remaining}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

interface ActionButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  badge?: string;
  active?: boolean;
  disabled?: boolean;
  compact?: boolean;
  theme: ThemePalette;
  onPress: () => void;
}

function ActionButton({
  icon,
  label,
  badge,
  active,
  disabled,
  compact,
  theme,
  onPress,
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.actionBtn,
        {
          backgroundColor: active ? theme.accentSoft : theme.surface,
          borderColor: active ? theme.accent : theme.border,
          paddingVertical: compact ? 10 : 12,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
      ]}
    >
      <View style={styles.actionIconWrap}>
        <Ionicons
          name={icon}
          size={compact ? 20 : 24}
          color={active ? theme.accent : theme.textPrimary}
        />
        {badge ? (
          <View
            style={[
              styles.badge,
              { backgroundColor: active ? theme.accent : theme.surfaceAlt },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: active ? theme.accentText : theme.textSecondary },
              ]}
            >
              {badge}
            </Text>
          </View>
        ) : null}
      </View>
      <Text
        numberOfLines={1}
        style={[
          styles.actionLabel,
          {
            fontSize: compact ? 12 : 13,
            color: active ? theme.accent : theme.textSecondary,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  containerSide: {
    width: '100%',
    maxWidth: 340,
  },
  containerBottom: {
    width: '100%',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  actionIconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -24,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  actionLabel: {
    fontWeight: '600',
  },
  padGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  padCellSide: {
    width: '31.2%',
    aspectRatio: 1.05,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  padDigitSide: {
    fontSize: 32,
    fontWeight: '700',
    includeFontPadding: false,
  },
  padRowBottom: {
    flexDirection: 'row',
    gap: 6,
  },
  padWrapBottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  padCellBottom: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  padCellWrap: {
    width: '18%',
    minWidth: 50,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  padDigitBottom: {
    fontWeight: '700',
    includeFontPadding: false,
  },
  padCount: {
    fontSize: 11,
    fontWeight: '600',
  },
});
