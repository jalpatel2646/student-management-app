import { StyleSheet, Text } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import Button from './Button';
import Card from './Card';

export default function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}) {
  const { colors } = useTheme();

  return (
    <Card style={styles.card}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.muted }]}>{message}</Text>

      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          style={styles.action}
          variant="primary"
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 420,
  },
  action: {
    marginTop: SPACING.sm,
    alignSelf: 'stretch',
  },
});
