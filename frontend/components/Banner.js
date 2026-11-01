import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

const VARIANT_STYLES = {
  success: {
    container: {
      backgroundColor: COLORS.successSoft,
      borderColor: '#BBF7D0',
    },
    text: COLORS.success,
  },
  error: {
    container: {
      backgroundColor: COLORS.dangerSoft,
      borderColor: '#FECACA',
    },
    text: COLORS.danger,
  },
  info: {
    container: {
      backgroundColor: COLORS.primarySoft,
      borderColor: '#BFDBFE',
    },
    text: COLORS.primaryDark,
  },
  warning: {
    container: {
      backgroundColor: COLORS.warningSoft,
      borderColor: '#FDE68A',
    },
    text: COLORS.warning,
  },
};

export default function Banner({
  message,
  variant = 'info',
  onDismiss,
  style,
}) {
  if (!message) {
    return null;
  }

  const variantStyle = VARIANT_STYLES[variant] || VARIANT_STYLES.info;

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
