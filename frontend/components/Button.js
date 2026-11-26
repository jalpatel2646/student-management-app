import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { LAYOUT, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export default function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
}) {
  const { colors, isDark, shadows } = useTheme();
  const isDisabled = disabled || loading;
  const indicatorColor = variant === 'secondary' || variant === 'ghost'
    ? colors.primary
    : (variant === 'primary' && isDark ? '#0D0D12' : '#FFFFFF');

  const variantStyles = {
    primary: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
      ...shadows.goldGlow,
    },
    secondary: {
      backgroundColor: isDark ? '#202028' : colors.surface,
      borderColor: isDark ? '#30303E' : colors.border,
    },
    danger: {
      backgroundColor: colors.danger,
      borderColor: colors.danger,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
  };

  const labelStyles = {
    primary: { color: isDark ? '#0D0D12' : '#FFFFFF', fontWeight: '800' },
    secondary: { color: colors.text, fontWeight: '700' },
    danger: { color: '#FFFFFF', fontWeight: '700' },
    ghost: { color: colors.primary, fontWeight: '700' },
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={indicatorColor} />
      ) : (
        <Text style={[styles.label, labelStyles[variant]]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: LAYOUT.minTouchTarget,
    borderRadius: RADII.button,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: TYPOGRAPHY.body,
    fontWeight: '700',
  },
});
