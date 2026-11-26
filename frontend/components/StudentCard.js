import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SHADOWS, SPACING } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function StudentCard({ student, onPress }) {
  const { colors, shadows } = useTheme();
  const initials = getInitials(student.name);

  return (
    <Pressable
      accessibilityLabel={`View ${student.name}, enrollment ${student.enrollmentNumber}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          ...shadows.card,
        },
        pressed ? styles.pressed : null,
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
        <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={[styles.name, { color: colors.text }]}>{student.name}</Text>
          <View style={[styles.semesterBadge, { backgroundColor: colors.surfaceMuted }]}>
            <Text style={[styles.semesterText, { color: colors.mutedText }]}>Sem {student.semester}</Text>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <View style={[styles.rollBadge, { backgroundColor: colors.pillGold, borderColor: colors.borderGold }]}>
            <Text style={[styles.rollText, { color: colors.primary }]}>{student.enrollmentNumber}</Text>
          </View>
          <Text numberOfLines={1} style={[styles.department, { color: colors.mutedText }]}>
            • {student.department}
          </Text>
        </View>
      </View>

      <View style={[styles.actionPill, { backgroundColor: colors.pillGold, borderColor: colors.borderGold }]}>
        <Text style={[styles.actionText, { color: colors.primary }]}>View →</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.995 }],
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(245, 184, 46, 0.15)',
    borderWidth: 1.5,
    borderColor: '#F5B82E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#F5B82E',
    fontSize: 16,
    fontWeight: '800',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  name: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  semesterBadge: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  semesterText: {
    color: COLORS.mutedText,
    fontSize: 11,
    fontWeight: '700',
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rollBadge: {
    backgroundColor: 'rgba(245, 184, 46, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 46, 0.25)',
  },
  rollText: {
    color: '#F5B82E',
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  department: {
    color: COLORS.mutedText,
    fontSize: 12,
    flex: 1,
  },
  actionPill: {
    backgroundColor: 'rgba(245, 184, 46, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 46, 0.25)',
  },
  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F5B82E',
  },
});
