import { Link, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AuthLayout from '../../components/AuthLayout';
import Banner from '../../components/Banner';
import Button from '../../components/Button';
import FormField from '../../components/FormField';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { describeApiError } from '../../services/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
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
      footer={(
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Link href="/login" style={styles.footerLink}>
            Sign in
          </Link>
        </View>
      )}
      subtitle="Create a student account to access the directory and campus statistics."
      title="Create your account"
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
          placeholder="Dharmi Patel"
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
          placeholder="Re-enter your password"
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
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: SPACING.md,
  },
  submit: {
    marginTop: SPACING.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    flexWrap: 'wrap',
  },
  footerText: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: TYPOGRAPHY.caption,
  },
  footerLink: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '800',
  },
});
