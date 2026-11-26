import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export default function Banner({
  message,
  variant = 'info',
  onDismiss,
  style,
}) {
  const { colors } = useTheme();

  if (!message) {
    return null;
  }

  const variantStyles = {
    success: {
      container: {
        backgroundColor: colors.pillGreen,
        borderColor: colors.success,
      },
      text: colors.pillGreenText,
    },
    error: {
      container: {
        backgroundColor: colors.pillRed,
        borderColor: colors.danger,
      },
      text: colors.pillRedText,
    },
    info: {
      container: {
        backgroundColor: colors.pillGold,
        borderColor: colors.primary,
      },
      text: colors.primary,
    },
    warning: {
      container: {
        backgroundColor: colors.pillOrange,
        borderColor: colors.warning,
      },
      text: colors.pillOrangeText,
    },
  };

  const variantStyle = variantStyles[variant] || variantStyles.info;

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[styles.container, variantStyle.container, style]}
    >
      <Text style={[styles.message, { color: variantStyle.text }]}>
        {message}
      </Text>

      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss message"
          hitSlop={8}
          onPress={onDismiss}
          style={styles.dismiss}
        >
          <Text style={[styles.dismissText, { color: variantStyle.text }]}>
            Dismiss
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  message: {
    flex: 1,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '600',
    lineHeight: 19,
  },
  dismiss: {
    minHeight: 40,
    justifyContent: 'center',
  },
  dismissText: {
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
  },
});
