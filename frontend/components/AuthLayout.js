import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  COLORS,
  LAYOUT,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../constants/theme';
import Card from './Card';

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.safe}>
      <View pointerEvents="none" style={styles.decorations}>
        <View style={styles.circleLarge} />
        <View style={styles.circleSmall} />
      </View>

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
            <View accessibilityRole="header" style={styles.brandRow}>
              <View style={styles.logo}>
                <Text style={styles.logoText}>SMS</Text>
              </View>
              <View style={styles.brandText}>
                <Text style={styles.eyebrow}>Student Management</Text>
                <Text style={styles.brandName}>Campus workspace</Text>
              </View>
            </View>

            <View style={styles.headingBlock}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

            <Card style={styles.card}>{children}</Card>

            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
  },
  flex: {
    flex: 1,
  },
  decorations: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  circleLarge: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -160,
    right: -110,
  },
  circleSmall: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -90,
    left: -80,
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
    gap: SPACING.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: RADII.md,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: COLORS.primaryDark,
    fontSize: TYPOGRAPHY.body,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  brandText: {
    gap: 2,
  },
  eyebrow: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: TYPOGRAPHY.small,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  brandName: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.subtitle,
    fontWeight: '800',
  },
  headingBlock: {
    gap: SPACING.xs,
  },
  title: {
    color: COLORS.white,
    fontSize: TYPOGRAPHY.title,
    fontWeight: '900',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: TYPOGRAPHY.body,
    lineHeight: 23,
  },
  card: {
    padding: SPACING.lg,
    borderWidth: 0,
  },
  footer: {
    alignItems: 'center',
  },
});
