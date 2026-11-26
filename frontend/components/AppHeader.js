import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';

function HamburgerIcon({ size = 24, color = COLORS.text }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 6h16M4 12h16M4 18h16" />
    </Svg>
  );
}

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function AppHeader({ title = 'Student Portal', onOpenDrawer }) {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        {/* Hamburger Menu Button */}
        <Pressable
          hitSlop={12}
          onPress={onOpenDrawer}
          style={({ pressed }) => [
            styles.menuButton,
            pressed && { backgroundColor: COLORS.surfaceMuted },
          ]}
        >
          <HamburgerIcon color={COLORS.text} size={22} />
        </Pressable>

        {/* Screen / App Title with Nexora Logo */}
        <View style={styles.titleContainer}>
          <View style={styles.titleRow}>
            <Image
              source={require('../assets/nexora-logo.jpg')}
              style={styles.headerLogo}
              resizeMode="contain"
            />
            <Text numberOfLines={1} style={styles.title}>
              {title}
            </Text>
          </View>
        </View>

        {/* User Avatar (shortcut to Profile) */}
        <Pressable
          hitSlop={8}
          onPress={() => router.push('/profile')}
          style={({ pressed }) => [
            styles.avatarButton,
            pressed && { opacity: 0.8 },
          ]}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
          </View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    zIndex: 10,
  },
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    maxWidth: '100%',
  },
  headerLogo: {
    width: 36,
    height: 24,
    borderRadius: 6,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '800',
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  avatarButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
});
