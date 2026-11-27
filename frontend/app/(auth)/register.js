import { Link, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AuthLayout from '../../src/components/AuthLayout';
import Banner from '../../src/components/Banner';
import Button from '../../src/components/Button';
import FormField from '../../src/components/FormField';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { describeApiError } from '../../src/services/api';
import { useTheme } from '../../src/contexts/ThemeContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { colors } = useTheme();
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function setField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit() {
    if (submitting) {
      return;
    }

    const nextErrors = {};

    if (values.name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }

    if (!EMAIL_PATTERN.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (values.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (values.confirmPassword !== values.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      router.replace('/dashboard');
    } catch (error) {
      setFormError(describeApiError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      tag="NEXORA"
      mainTitle="Create your"
      accentTitle="account"
      subtitle="Join Nexora Attendance Portal to access records and results."
      cardTitle="Register"
      cardSubtitle="Enter your details to create an account"
    >
      <View style={styles.form}>
        {formError ? (
          <Banner message={formError} onDismiss={() => setFormError('')} variant="error" />
        ) : null}

        <FormField
          autoCapitalize="words"
          autoComplete="name"
          editable={!submitting}
          error={errors.name}
          label="Full name"
          maxLength={100}
          onChangeText={(value) => setField('name', value)}
          onSubmitEditing={() => emailRef.current?.focus()}
          placeholder="Aiden Brooks"
          required
          returnKeyType="next"
          textContentType="name"
          value={values.name}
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
          onSubmitEditing={() => passwordRef.current?.focus()}
          placeholder="student@example.com"
          ref={emailRef}
          required
          returnKeyType="next"
          textContentType="emailAddress"
          value={values.email}
        />

        <FormField
          autoComplete="new-password"
          editable={!submitting}
          error={errors.password}
          hint="Use at least 6 characters."
          label="Password"
          onChangeText={(value) => setField('password', value)}
          onSubmitEditing={() => confirmRef.current?.focus()}
          placeholder="Create a password"
          ref={passwordRef}
          required
          returnKeyType="next"
          secureTextEntry
          textContentType="newPassword"
          value={values.password}
        />

        <FormField
          autoComplete="new-password"
          editable={!submitting}
          error={errors.confirmPassword}
          label="Confirm password"
          onChangeText={(value) => setField('confirmPassword', value)}
          onSubmitEditing={handleSubmit}
          placeholder="Re-enter password"
          ref={confirmRef}
          required
          returnKeyType="go"
          secureTextEntry
          textContentType="newPassword"
          value={values.confirmPassword}
        />

        <Button
          label="Create account"
          loading={submitting}
          onPress={handleSubmit}
          style={styles.submit}
        />

        <View style={styles.signinRow}>
          <Text style={[styles.signinPrompt, { color: colors.muted }]}>Already have an account? </Text>
          <Link href="/login" style={[styles.signinLink, { color: colors.primary }]}>
            Sign in
          </Link>
        </View>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: SPACING.md,
  },
  submit: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    height: 48,
    marginTop: SPACING.xs,
  },
  signinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  signinPrompt: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  signinLink: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
});
