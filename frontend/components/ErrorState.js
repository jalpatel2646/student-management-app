import { StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import Button from './Button';
import Card from './Card';

export default function ErrorState({
  title = 'Unable to load data',
  message = 'Please check your connection and try again.',
  onRetry,
  retryLabel = 'Try again',
}) {
  return (
    <Card style={styles.card}>
      <View accessibilityRole="alert">
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      {onRetry ? (
        <Button
          accessibilityLabel={retryLabel}
          label={retryLabel}
          onPress={onRetry}
          variant="secondary"
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: SPACING.md,
    borderColor: '#FECACA',
    backgroundColor: COLORS.dangerSoft,
  },
  title: {
    color: COLORS.danger,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  message: {
    color: COLORS.danger,
    fontSize: TYPOGRAPHY.caption,
    lineHeight: 20,
    marginTop: SPACING.xs,
  },
});
