import { Link, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import AuthLayout from '../../src/components/AuthLayout';
import Banner from '../../src/components/Banner';
import Button from '../../src/components/Button';
import FormField from '../../src/components/FormField';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { describeApiError } from '../../src/services/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { colors, isDark } = useTheme();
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
      tag="NEXORA"
      mainTitle="Welcome to"
      accentTitle="Nexora"
      subtitle="Attendance & Student Management Portal"
      cardTitle="Sign In"
      cardSubtitle="Enter your credentials to continue"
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
          label="Email"
          maxLength={254}
          onChangeText={(value) => {
            setEmail(value);
            setErrors((current) => ({ ...current, email: undefined }));
          }}
          onSubmitEditing={() => passwordRef.current?.focus()}
          placeholder="you@example.com"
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
          placeholder="••••••••"
          ref={passwordRef}
          required
          returnKeyType="go"
          secureTextEntry
          textContentType="password"
          value={password}
        />

        {/* Primary Log In Button (Warm Terracotta from Reference Image 2) */}
        <Button
          label="Log in"
          loading={submitting}
          onPress={handleSubmit}
          style={styles.loginButton}
        />

        {/* Links */}
        <View style={styles.linksRow}>
          <Pressable onPress={() => {}}>
            <Text style={[styles.forgotText, { color: colors.muted }]}>Forgot password?</Text>
          </Pressable>
        </View>

        <View style={styles.signupRow}>
          <Text style={[styles.signupPrompt, { color: colors.muted }]}>Don't have an account? </Text>
          <Link href="/register" style={[styles.signupLink, { color: colors.primary }]}>
            Sign up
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
  loginButton: {
    backgroundColor: COLORS.primary, // #B85D36
    borderRadius: RADII.button,
    height: 48,
    marginTop: SPACING.xs,
  },
  linksRow: {
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  forgotText: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  signupPrompt: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
  },
  signupLink: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.caption,
    fontWeight: '700',
  },
});
