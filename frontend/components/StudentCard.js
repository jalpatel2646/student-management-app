import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function StudentCard({ student, onPress }) {
  const initials = getInitials(student.name);

  return (
    <Pressable
      accessibilityLabel={`View ${student.name}, enrollment ${student.enrollmentNumber}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={styles.name}>{student.name}</Text>
          <View style={styles.semesterBadge}>
            <Text style={styles.semesterText}>Sem {student.semester}</Text>
          </View>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.rollBadge}>
            <Text style={styles.rollText}>{student.enrollmentNumber}</Text>
          </View>
          <Text numberOfLines={1} style={styles.department}>
            • {student.department}
          </Text>
        </View>
      </View>

      <View style={styles.actionPill}>
        <Text style={styles.actionText}>View →</Text>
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
