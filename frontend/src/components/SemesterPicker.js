import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

const SEMESTERS = Array.from({ length: 12 }, (_, index) => index + 1);

export default function SemesterPicker({
  label = 'Semester',
  value,
  onChange,
  includeAll = false,
  error,
  required = false,
  accessibilityLabel,
}) {
  const { colors, isDark } = useTheme();
  const options = includeAll ? [null, ...SEMESTERS] : SEMESTERS;

  return (
    <View
      accessibilityLabel={accessibilityLabel || label}
      accessibilityRole="radiogroup"
      style={styles.container}
    >
      <Text style={[styles.label, { color: colors.text }]}>
        {label}
        {required ? <Text style={[styles.required, { color: colors.danger }]}> *</Text> : null}
      </Text>

      <View style={styles.options}>
        {options.map((option) => {
          const isSelected = value === option;
          const optionLabel = option === null ? 'All' : `Semester ${option}`;

          return (
            <Pressable
              accessibilityLabel={optionLabel}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              key={option ?? 'all'}
              onPress={() => onChange(option)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
                isSelected ? [styles.chipSelected, { backgroundColor: colors.primary, borderColor: colors.primary }] : null,
                pressed ? styles.chipPressed : null,
              ]}
            >
              <Text style={[
                styles.chipText,
                { color: colors.text },
                isSelected ? [styles.chipTextSelected, { color: isDark ? '#0D0D12' : '#FFFFFF' }] : null,
              ]}>
                {option === null ? 'All' : option}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.error, { color: colors.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xs,
  },
  label: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  required: {
    color: COLORS.danger,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  chipPressed: {
    opacity: 0.78,
  },
  chipText: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  chipTextSelected: {
    color: COLORS.white,
  },
  error: {
    color: COLORS.danger,
    fontSize: TYPOGRAPHY.caption,
  },
});
