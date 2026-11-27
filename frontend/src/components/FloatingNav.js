import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { usePathname, useRouter } from 'expo-router';
import { COLORS, RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

function NavIcon({ name, color, size = 18 }) {
  switch (name) {
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Path d="M9 22V12h6v10" />
        </Svg>
      );
    case 'attendance':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M9 11l3 3L22 4" />
          <Path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </Svg>
      );
    case 'results':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Circle cx="12" cy="8" r="7" />
          <Path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" />
        </Svg>
      );
    case 'me':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <Circle cx="12" cy="7" r="4" />
        </Svg>
      );
    default:
      return null;
  }
}

export default function FloatingNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { colors, shadows } = useTheme();

  const tabs = [
    {
      key: 'home',
      label: 'Home',
      icon: 'home',
      route: '/dashboard',
      isActive: pathname === '/dashboard' || pathname === '/',
    },
    {
      key: 'attendance',
      label: 'Attendance',
      icon: 'attendance',
      route: '/attendance',
      isActive: pathname.startsWith('/attendance'),
    },
    {
      key: 'results',
      label: 'Results',
      icon: 'results',
      route: '/results',
      isActive: pathname.startsWith('/results'),
    },
    {
      key: 'me',
      label: 'Me',
      icon: 'me',
      route: '/profile',
      isActive: pathname.startsWith('/profile'),
    },
  ];

  return (
    <View style={styles.floatingContainer} pointerEvents="box-none">
      <View
        style={[
          styles.capsule,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            ...shadows.floating,
          },
        ]}
      >
        {tabs.map((tab) => {
          const active = tab.isActive;
          return (
            <Pressable
              key={tab.key}
              onPress={() => router.push(tab.route)}
              style={({ pressed }) => [
                styles.tabItem,
                active && [
                  styles.tabItemActive,
                  {
                    backgroundColor: colors.pillGold,
                    borderColor: colors.borderGold,
                  },
                ],
                pressed && { opacity: 0.8 },
              ]}
            >
              <NavIcon
                name={tab.icon}
                color={active ? colors.primary : colors.muted}
                size={18}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: colors.muted },
                  active && [styles.tabLabelActive, { color: colors.primary }],
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16161E',
    borderRadius: RADII.full,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#2A2A38',
    gap: 4,
    ...SHADOWS.floating,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.full,
  },
  tabItemActive: {
    backgroundColor: 'rgba(245, 184, 46, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 46, 0.35)',
  },
  tabLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#F5B82E',
    fontWeight: '800',
  },
});
