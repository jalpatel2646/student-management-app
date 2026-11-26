import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

const VARIANT_STYLES = {
  success: {
    container: {
      backgroundColor: 'rgba(16, 185, 129, 0.15)',
      borderColor: 'rgba(16, 185, 129, 0.3)',
    },
    text: '#34D399',
  },
  error: {
    container: {
      backgroundColor: 'rgba(239, 68, 68, 0.15)',
      borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    text: '#F87171',
  },
  info: {
    container: {
      backgroundColor: 'rgba(245, 184, 46, 0.15)',
      borderColor: 'rgba(245, 184, 46, 0.3)',
    },
    text: '#F5B82E',
  },
  warning: {
    container: {
      backgroundColor: 'rgba(245, 158, 11, 0.15)',
      borderColor: 'rgba(245, 158, 11, 0.3)',
    },
    text: '#FBBF24',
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
