import { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  COLORS,
  LAYOUT,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

const FormField = forwardRef(function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  secureTextEntry = false,
  required = false,
  editable = true,
  multiline = false,
  style,
  onFocus,
  onBlur,
  accessibilityLabel,
  ...inputProps
}, ref) {
  const { colors, isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isSecretVisible, setIsSecretVisible] = useState(false);
  const hasError = Boolean(error);

  function handleFocus(event) {
    setIsFocused(true);
    onFocus?.(event);
  }

  function handleBlur(event) {
    setIsFocused(false);
    onBlur?.(event);
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.label, { color: colors.text }]}>
        {label}
        {required ? <Text style={[styles.required, { color: colors.danger }]}> *</Text> : null}
      </Text>

      <View
        style={[
          styles.inputShell,
          {
            backgroundColor: isDark ? '#131319' : colors.surface,
            borderColor: isFocused ? colors.primary : colors.border,
          },
          isFocused ? (isDark ? styles.inputShellFocusedDark : styles.inputShellFocusedLight) : null,
          hasError ? styles.inputShellError : null,
          !editable ? styles.inputShellDisabled : null,
        ]}
      >
        <TextInput
          {...inputProps}
          ref={ref}
          accessibilityLabel={accessibilityLabel || label}
          accessibilityHint={hint}
          accessibilityState={{ disabled: !editable }}
          editable={editable}
          multiline={multiline}
          onBlur={handleBlur}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedText}
          secureTextEntry={secureTextEntry && !isSecretVisible}
          style={[
            styles.input,
            { color: colors.text },
            multiline ? styles.multilineInput : null,
          ]}
          value={value}
        />

        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSecretVisible ? 'Hide password' : 'Show password'}
            hitSlop={8}
            onPress={() => setIsSecretVisible((visible) => !visible)}
            style={styles.secretButton}
          >
            <Text style={[styles.secretButtonText, { color: colors.primary }]}>
              {isSecretVisible ? 'Hide' : 'Show'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}

      {!error && hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
});

export default FormField;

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
  inputShell: {
    minHeight: LAYOUT.minTouchTarget,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.lg,
    backgroundColor: '#131319',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  inputShellFocusedDark: {
    backgroundColor: '#1A1A22',
  },
  inputShellFocusedLight: {
    backgroundColor: '#FFFFFF',
  },
  inputShellError: {
    borderColor: '#EF4444',
  },
  inputShellDisabled: {
    opacity: 0.6,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.body,
    paddingVertical: SPACING.sm,
  },
  multilineInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  secretButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingLeft: SPACING.sm,
  },
  secretButtonText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  error: {
    color: COLORS.danger,
    fontSize: TYPOGRAPHY.caption,
  },
  hint: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    lineHeight: 18,
  },
});
