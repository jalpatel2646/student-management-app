import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, LAYOUT, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';

const VARIANT_STYLES = {
  primary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...SHADOWS.goldGlow,
  },
  secondary: {
    backgroundColor: '#202028',
    borderColor: '#30303E',
  },
  danger: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
};

const LABEL_STYLES = {
  primary: { color: COLORS.darkText, fontWeight: '800' },
  secondary: { color: COLORS.text, fontWeight: '700' },
  danger: { color: COLORS.white, fontWeight: '700' },
  ghost: { color: COLORS.primary, fontWeight: '700' },
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
}) {
  const isDisabled = disabled || loading;
  const indicatorColor = variant === 'secondary' || variant === 'ghost'
    ? COLORS.primary
    : COLORS.white;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        VARIANT_STYLES[variant],
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={indicatorColor} />
      ) : (
        <Text style={[styles.label, LABEL_STYLES[variant]]}>{label}</Text>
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
