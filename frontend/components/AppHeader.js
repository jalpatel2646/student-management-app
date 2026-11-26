import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

function HamburgerIcon({ size = 24, color }) {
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
  const { colors, isDark, toggleTheme } = useTheme();

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        {/* Hamburger Menu Button */}
        <Pressable
          hitSlop={12}
          onPress={onOpenDrawer}
          style={({ pressed }) => [
            styles.menuButton,
            pressed && { backgroundColor: colors.surfaceMuted },
          ]}
        >
          <HamburgerIcon color={colors.text} size={22} />
        </Pressable>

        {/* Screen / App Title */}
        <View style={styles.titleContainer}>
          <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
        </View>

        {/* Quick Theme Switcher Pill */}
        <Pressable
          hitSlop={8}
          onPress={toggleTheme}
          style={({ pressed }) => [
            styles.themeSwitchButton,
            { backgroundColor: isDark ? '#1C1C24' : '#EFEAE1', borderColor: colors.border },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={styles.themeSwitchEmoji}>{isDark ? '🌙' : '☀️'}</Text>
        </Pressable>

        {/* User Avatar (shortcut to Profile) */}
        <Pressable
          hitSlop={8}
          onPress={() => router.push('/profile')}
          style={({ pressed }) => [
            styles.avatarButton,
            pressed && { opacity: 0.8 },
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: isDark ? '#0D0D12' : '#FFFFFF' }]}>{getInitials(user?.name)}</Text>
          </View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    borderBottomWidth: 1,
    zIndex: 10,
  },
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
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
  title: {
    fontSize: TYPOGRAPHY.heading,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  themeSwitchButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  themeSwitchEmoji: {
    fontSize: 15,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '900',
  },
});
