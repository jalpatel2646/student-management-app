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

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const passwordRef = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (submitting) {
      return;
    }

    const nextErrors = {};

    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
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
          <Text style={styles.footerText}>New to the system?</Text>
          <Link href="/register" style={styles.footerLink}>
            Create an account
          </Link>
        </View>
      )}
      subtitle="Sign in to manage student records, search the directory, and review campus statistics."
      title="Welcome back"
    >
      <View style={styles.form}>
        {formError ? (
          <Banner message={formError} onDismiss={() => setFormError('')} variant="error" />
        ) : null}

        <FormField
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          editable={!submitting}
          error={errors.email}
          keyboardType="email-address"
          label="Email address"
          maxLength={254}
          onChangeText={(value) => {
            setEmail(value);
            setErrors((current) => ({ ...current, email: undefined }));
          }}
          onSubmitEditing={() => passwordRef.current?.focus()}
          placeholder="student@example.com"
          required
          returnKeyType="next"
          textContentType="emailAddress"
          value={email}
        />

        <FormField
          autoComplete="current-password"
          editable={!submitting}
          error={errors.password}
          label="Password"
          onChangeText={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: undefined }));
          }}
          onSubmitEditing={handleSubmit}
          placeholder="Enter your password"
          ref={passwordRef}
          required
          returnKeyType="go"
          secureTextEntry
          textContentType="password"
          value={password}
        />

        <Button
          label="Sign in"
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
