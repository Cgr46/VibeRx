// Mr.Charan — VibeRx
import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight, Shadows } from '@/constants/theme';

interface GoldButtonProps {
  label: string;
  onPress: () => void;
  icon?: string;
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  fullWidth?: boolean;
}

export function GoldButton({ label, onPress, variant = 'primary', size = 'md', disabled, fullWidth }: GoldButtonProps) {
  const isPrimary = variant === 'primary';
  const isOutline = variant === 'outline';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' && styles.sm,
        size === 'lg' && styles.lg,
        isPrimary && styles.primary,
        isOutline && styles.outline,
        variant === 'ghost' && styles.ghost,
        fullWidth && styles.fullWidth,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[
        styles.label,
        size === 'sm' && styles.labelSm,
        size === 'lg' && styles.labelLg,
        isPrimary && styles.labelPrimary,
        isOutline && styles.labelOutline,
        variant === 'ghost' && styles.labelGhost,
      ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
    minHeight: 44,
  },
  sm: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2, minHeight: 36 },
  lg: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, minHeight: 52 },
  primary: { backgroundColor: Colors.primary, ...Shadows.goldenSm },
  outline: { borderWidth: 1.5, borderColor: Colors.primary },
  ghost: {},
  fullWidth: { alignSelf: 'stretch' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.4 },
  label: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  labelSm: { fontSize: FontSize.sm },
  labelLg: { fontSize: FontSize.lg },
  labelPrimary: { color: Colors.textOnPrimary, fontWeight: FontWeight.bold },
  labelOutline: { color: Colors.primary },
  labelGhost: { color: Colors.textSecondary },
});
