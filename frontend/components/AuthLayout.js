import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  COLORS,
  FONTS,
  LAYOUT,
  RADII,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

function GraduationCapIcon({ size = 28, color = COLORS.primary }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <Path d="M6 12v5c3 3 9 3 12 0v-5" />
    </Svg>
  );
}

export default function AuthLayout({
  tag = 'SIGN IN',
  mainTitle = 'Sign in',
  accentTitle = 'your way',
  subtitle = 'Email, Google, or campus ID — your choice.',
  cardTitle = 'Classy Representative',
  cardSubtitle = 'Welcome back',
  children,
  footer,
}) {
  const { colors, isDark, shadows, toggleTheme } = useTheme();

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.column}>
            {/* Top Row with Theme Switcher */}
            <View style={styles.topControlRow}>
              <View style={{ flex: 1 }} />
              <Pressable
                onPress={toggleTheme}
                style={[
                  styles.themeTogglePill,
                  { backgroundColor: isDark ? '#1C1C24' : '#EFEAE1', borderColor: colors.border },
                ]}
              >
                <Text style={styles.themeToggleText}>
                  {isDark ? '🌙 Dark Gold' : '☀️ Light'}
                </Text>
              </Pressable>
            </View>

            {/* Top Eyebrow Tag */}
            <View style={styles.eyebrowContainer}>
              <View style={[styles.eyebrowLine, { backgroundColor: colors.mutedText }]} />
              <Text style={[styles.eyebrowText, { color: colors.primary }]}>{tag}</Text>
              <View style={[styles.eyebrowLine, { backgroundColor: colors.mutedText }]} />
            </View>

            {/* Editorial Header */}
            <View style={styles.headerBlock}>
              <Text style={[styles.editorialHeadline, { color: colors.text }]}>
                {mainTitle}{' '}
                <Text style={[styles.editorialAccent, { color: colors.primary }]}>{accentTitle}</Text>
              </Text>
              <Text style={[styles.editorialSubtitle, { color: colors.muted }]}>{subtitle}</Text>
            </View>

            {/* Rounded Card */}
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, ...shadows.card }]}>
              {/* Brand Logo */}
              <View style={styles.logoContainer}>
                <Image
                  source={require('../assets/nexora-logo.jpg')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>

              {/* Card Title & Subtitle */}
              {cardTitle ? <Text style={[styles.cardHeading, { color: colors.text }]}>{cardTitle}</Text> : null}
              {cardSubtitle ? <Text style={[styles.cardSubheading, { color: colors.muted }]}>{cardSubtitle}</Text> : null}

              {/* Form Content */}
              <View style={styles.formContainer}>{children}</View>
            </View>

            {/* Footer */}
            {footer ? (
              <View style={styles.footerContainer}>{footer}</View>
            ) : (
              <View style={styles.defaultFooter}>
                <Text style={[styles.footerNote, { color: colors.mutedText }]}>
                  Nexora <Text style={[styles.footerAccent, { color: colors.primary }]}>• Attendance Portal</Text>
                </Text>
                <Text style={[styles.footerPrivacy, { color: colors.mutedText }]}>Secure Campus System</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background, // Warm cream #F8F5EE
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xl,
  },
  column: {
    width: '100%',
    maxWidth: LAYOUT.maxAuthWidth,
    alignSelf: 'center',
    gap: SPACING.md,
  },
  topControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: -SPACING.xs,
  },
  themeTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  themeToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  eyebrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  eyebrowLine: {
    width: 24,
    height: 1,
    backgroundColor: COLORS.mutedText,
  },
  eyebrowText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  headerBlock: {
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  editorialHeadline: {
    fontFamily: FONTS.serif,
    fontSize: 34,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '400',
    letterSpacing: -0.5,
  },
  editorialAccent: {
    fontFamily: FONTS.serif,
    fontStyle: 'italic',
    color: COLORS.primary,
    fontWeight: '400',
  },
  editorialSubtitle: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    backgroundColor: '#FAF7F2',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#EFE9DE',
  },
  logoImage: {
    width: 200,
    height: 120,
    borderRadius: 12,
  },
  cardHeading: {
    fontFamily: FONTS.serif,
    fontSize: 22,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 4,
  },
  cardSubheading: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.caption,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  formContainer: {
    width: '100%',
    gap: SPACING.md,
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  defaultFooter: {
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.xs,
  },
  footerNote: {
    color: COLORS.mutedText,
    fontSize: 12,
  },
  footerAccent: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  footerPrivacy: {
    color: COLORS.mutedText,
    fontSize: 11,
    textDecorationLine: 'underline',
  },
});
