import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  COLORS,
  LAYOUT,
  RADII,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/theme';

export default function SelectField({
  label,
  value,
  options = [],
  onChange,
  placeholder = 'Select an option',
  hint,
  required = false,
  disabled = false,
  emptyMessage = 'No options available',
  accessibilityLabel,
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value) || null;

  function handleSelect(option) {
    onChange?.(option.value);
    setOpen(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[styles.shell, disabled ? styles.shellDisabled : null]}
      >
        <Text
          numberOfLines={1}
          style={[styles.value, !selected ? styles.placeholder : null]}
        >
          {selected ? selected.label : placeholder}
        </Text>
        <Text style={styles.chevron}>{'\u25BE'}</Text>
      </Pressable>

      {hint ? <Text style={styles.hint}>{hint}</Text> : null}

      <Modal
        animationType="fade"
        onRequestClose={() => setOpen(false)}
        transparent
        visible={open}
      >
        <Pressable onPress={() => setOpen(false)} style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>{label}</Text>
            {options.length === 0 ? (
              <Text style={styles.emptyMessage}>{emptyMessage}</Text>
            ) : (
              <ScrollView style={styles.optionList}>
                {options.map((option) => {
                  const isSelected = option.value === value;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      key={option.value}
                      onPress={() => handleSelect(option)}
                      style={[styles.optionRow, isSelected ? styles.optionRowSelected : null]}
                    >
                      <Text
                        style={[styles.optionText, isSelected ? styles.optionTextSelected : null]}
                      >
                        {option.label}
                      </Text>
                      {isSelected ? <Text style={styles.checkmark}>{'\u2713'}</Text> : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => setOpen(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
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
  shell: {
    minHeight: LAYOUT.minTouchTarget,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.lg,
    backgroundColor: '#131319',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  shellDisabled: {
    backgroundColor: COLORS.surfaceMuted,
    opacity: 0.7,
  },
  value: {
    flex: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
  },
  placeholder: {
    color: COLORS.muted,
  },
  chevron: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
  },
  hint: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  sheet: {
    backgroundColor: '#181822',
    borderWidth: 1,
    borderColor: '#2A2A38',
    borderRadius: RADII.lg,
    maxHeight: '70%',
    padding: SPACING.md,
    gap: SPACING.sm,
    ...SHADOWS.floating,
  },
  sheetTitle: {
    color: '#FFFFFF',
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  optionList: {
    flexGrow: 0,
  },
  optionRow: {
    minHeight: LAYOUT.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#282833',
  },
  optionRowSelected: {
    backgroundColor: 'rgba(245, 184, 46, 0.15)',
  },
  optionText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: TYPOGRAPHY.body,
    paddingVertical: SPACING.sm,
  },
  optionTextSelected: {
    color: '#F5B82E',
    fontWeight: '700',
  },
  checkmark: {
    color: '#F5B82E',
    fontSize: TYPOGRAPHY.body,
    fontWeight: '800',
  },
  emptyMessage: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
    paddingVertical: SPACING.md,
    textAlign: 'center',
  },
  closeButton: {
    minHeight: LAYOUT.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADII.button,
    backgroundColor: '#22222E',
    borderWidth: 1,
    borderColor: '#30303E',
  },
  closeButtonText: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '700',
  },
});
