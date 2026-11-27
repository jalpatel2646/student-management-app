import { Link, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import AuthLayout from '../../src/components/AuthLayout';
import Banner from '../../src/components/Banner';
import Button from '../../src/components/Button';
import FormField from '../../src/components/FormField';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { describeApiError } from '../../src/services/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GoogleIcon({ size = 18 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
      <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </Svg>
  );
}

function AppleIcon({ size = 18, color = COLORS.text }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.4c.64-.78 1.08-1.87.96-2.96-.94.04-2.07.63-2.73 1.41-.59.68-1.11 1.79-.97 2.85 1.05.08 2.1-.52 2.74-1.3z" />
    </Svg>
  );
}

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

        {/* Or Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Social / Alternate Logins (Matching Image 2) */}
        <Pressable
          style={({ pressed }) => [
            styles.socialButton,
            { backgroundColor: isDark ? '#16161D' : colors.surface, borderColor: colors.border },
            pressed && { backgroundColor: colors.surfaceMuted },
          ]}
          onPress={() => {
            setEmail('108647@gmail.com');
            setPassword('108647');
          }}
        >
          <GoogleIcon size={18} />
          <Text style={[styles.socialButtonText, { color: colors.text }]}>Continue with Google</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.appleButton,
            { backgroundColor: isDark ? '#16161D' : '#1C1815', borderColor: colors.border },
            pressed && { opacity: 0.9 },
          ]}
          onPress={() => {
            setEmail('jal@example.com');
            setPassword('Admin@123');
          }}
        >
          <AppleIcon size={18} color="#FFFFFF" />
          <Text style={styles.appleButtonText}>Continue with Apple</Text>
        </Pressable>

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
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginVertical: SPACING.xs,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    color: COLORS.mutedText,
    fontSize: 12,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    height: 48,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: '#2A2A35',
    backgroundColor: '#16161D',
  },
  socialButtonText: {
    color: '#FFFFFF',
    fontSize: TYPOGRAPHY.body,
    fontWeight: '600',
  },
  appleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    height: 48,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: '#2A2A35',
    backgroundColor: '#16161D',
  },
  appleButtonText: {
    color: '#FFFFFF',
    fontSize: TYPOGRAPHY.body,
    fontWeight: '600',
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
