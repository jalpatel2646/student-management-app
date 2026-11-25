import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import Button from './Button';
import FormField from './FormField';
import SemesterPicker from './SemesterPicker';
import SelectField from './SelectField';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ENROLLMENT_PATTERN = /^[A-Z0-9][A-Z0-9/_-]{2,29}$/;
const PHONE_PATTERN = /^\+?[0-9]{7,15}$/;

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  const enrollmentNumber = values.enrollmentNumber.trim().toUpperCase();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const department = values.department.trim();
  const semester = Number(values.semester);
  const transport = values.transport;

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters.';
  }

  if (!ENROLLMENT_PATTERN.test(enrollmentNumber)) {
    errors.enrollmentNumber = 'Use 3 to 30 letters, numbers, slashes, hyphens, or underscores.';
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!PHONE_PATTERN.test(phone)) {
    errors.phone = 'Enter 7 to 15 digits with an optional leading +.';
  }

  if (values.parentPhone && values.parentPhone.trim() && !PHONE_PATTERN.test(values.parentPhone.trim())) {
    errors.parentPhone = 'Enter 7 to 15 digits with an optional leading +.';
  }

  if (department.length < 2 || department.length > 100) {
    errors.department = 'Department must be between 2 and 100 characters.';
  }

  if (!Number.isInteger(semester) || semester < 1 || semester > 12) {
    errors.semester = 'Select a semester from 1 to 12.';
  }

  if (transport !== 'bus' && transport !== 'none') {
    errors.transport = 'Select Bus or None.';
  }

  return errors;
}

export default function StudentForm({
  initialValues,
  submitLabel,
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(() => ({
    name: initialValues?.name || '',
    enrollmentNumber: initialValues?.enrollmentNumber || '',
    email: initialValues?.email || '',
    phone: initialValues?.phone || '',
    parentPhone: initialValues?.parentPhone || '',
    department: initialValues?.department || '',
    semester: initialValues?.semester ?? null,
    transport: initialValues?.transport || 'none',
  }));
  const [errors, setErrors] = useState({});

  function setField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));

    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  async function handleSubmit() {
    if (submitting) {
      return;
    }

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit({
      name: values.name.trim(),
      enrollmentNumber: values.enrollmentNumber.trim().toUpperCase(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      parentPhone: values.parentPhone?.trim() || undefined,
      department: values.department.trim(),
      semester: Number(values.semester),
      transport: values.transport,
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.note}>Required fields are marked with an asterisk.</Text>

      <FormField
        autoCapitalize="words"
        autoComplete="name"
        editable={!submitting}
        error={errors.name}
        label="Full name"
        maxLength={100}
        onChangeText={(value) => setField('name', value)}
        placeholder="Dharmi Patel"
        required
        returnKeyType="next"
        textContentType="name"
        value={values.name}
      />

      <FormField
        autoCapitalize="characters"
        autoCorrect={false}
        editable={!submitting}
        error={errors.enrollmentNumber}
        hint="Normalized to uppercase by the server."
        label="Enrollment number"
        maxLength={30}
        onChangeText={(value) => setField('enrollmentNumber', value)}
        placeholder="CS2024001"
        required
        returnKeyType="next"
        value={values.enrollmentNumber}
      />

      <FormField
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        editable={!submitting}
        error={errors.email}
        keyboardType="email-address"
        label="Email address"
        maxLength={254}
        onChangeText={(value) => setField('email', value)}
        placeholder="student@example.com"
        required
        returnKeyType="next"
        textContentType="emailAddress"
        value={values.email}
      />

      <FormField
        autoComplete="tel"
        editable={!submitting}
        error={errors.phone}
        keyboardType="phone-pad"
        label="Phone number"
        maxLength={16}
        onChangeText={(value) => setField('phone', value)}
        placeholder="+919876543210"
        required
        returnKeyType="next"
        textContentType="telephoneNumber"
        value={values.phone}
      />

      <FormField
        autoComplete="tel"
        editable={!submitting}
        error={errors.parentPhone}
        hint="Used for instant SMS absence alerts. Optional (defaults to student phone)."
        keyboardType="phone-pad"
        label="Parent / Guardian phone"
        maxLength={16}
        onChangeText={(value) => setField('parentPhone', value)}
        placeholder="+919876543210"
        returnKeyType="next"
        textContentType="telephoneNumber"
        value={values.parentPhone}
      />

      <FormField
        autoCapitalize="words"
        editable={!submitting}
        error={errors.department}
        label="Department"
        maxLength={100}
        onChangeText={(value) => setField('department', value)}
        placeholder="Computer Science"
        required
        returnKeyType="done"
        value={values.department}
      />

      <SemesterPicker
        error={errors.semester}
        onChange={(value) => setField('semester', value)}
        required
        value={values.semester}
      />

      <SelectField
        error={errors.transport}
        label="Transport"
        onChange={(value) => setField('transport', value)}
        options={[
          { value: 'bus', label: 'Bus' },
          { value: 'none', label: 'None' },
        ]}
        placeholder="Select transport"
        required
        value={values.transport}
      />

      <View style={styles.actions}>
        <Button
          label={submitLabel}
          loading={submitting}
          onPress={handleSubmit}
          style={styles.action}
        />
        <Button
          disabled={submitting}
          label="Cancel"
          onPress={onCancel}
          style={styles.action}
          variant="secondary"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  note: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  actions: {
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  action: {
    width: '100%',
  },
});
