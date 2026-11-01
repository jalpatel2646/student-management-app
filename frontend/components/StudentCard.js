import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';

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

        <Text style={styles.enrollment}>{student.enrollmentNumber}</Text>
        <Text numberOfLines={1} style={styles.department}>{student.department}</Text>
      </View>

      <Text style={styles.chevron}>View</Text>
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
    borderRadius: RADII.lg,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.995 }],
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '900',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  name: {
    flex: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '800',
  },
  semesterBadge: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  semesterText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
  },
  enrollment: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  department: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  chevron: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
  },
});
