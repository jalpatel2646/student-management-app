import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import Button from './Button';
import Card from './Card';
import FormField from './FormField';
import SemesterPicker from './SemesterPicker';

export default function StudentFilters({
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  semester,
  onSemesterChange,
  onClear,
}) {
  const { width } = useWindowDimensions();
  const isWide = width >= 640;
  const hasFilters = Boolean(search.trim() || department.trim() || semester !== null);

  return (
    <Card style={styles.card}>
      <View style={[styles.fields, isWide ? styles.fieldsWide : null]}>
        <FormField
          accessibilityLabel="Search students by name or enrollment number"
          autoCapitalize="none"
          autoCorrect={false}
          label="Search students"
          maxLength={100}
          onChangeText={onSearchChange}
          placeholder="Name or enrollment number"
          returnKeyType="search"
          style={isWide ? styles.fieldWide : undefined}
          value={search}
        />

        <FormField
          accessibilityLabel="Filter by department"
          autoCapitalize="words"
          autoCorrect={false}
          label="Department"
          maxLength={100}
          onChangeText={onDepartmentChange}
          placeholder="For example, Computer"
          returnKeyType="search"
          style={isWide ? styles.fieldWide : undefined}
          value={department}
        />
      </View>

      <SemesterPicker
        accessibilityLabel="Filter by semester"
        includeAll
        label="Semester filter"
        onChange={onSemesterChange}
        value={semester}
      />

      <View style={styles.footer}>
        <Text style={styles.status}>
          {hasFilters ? 'Filters are active' : 'Showing all students'}
        </Text>

        <Button
          accessibilityLabel="Clear all student filters"
          disabled={!hasFilters}
          label="Clear filters"
          onPress={onClear}
          variant="ghost"
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: SPACING.md,
  },
  fields: {
    gap: SPACING.md,
  },
  fieldsWide: {
    flexDirection: 'row',
  },
  fieldWide: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  status: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '600',
  },
});
