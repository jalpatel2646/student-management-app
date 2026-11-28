import { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(320, SCREEN_WIDTH * 0.82);

function DrawerIcon({ name, color = COLORS.muted, size = 20 }) {
  switch (name) {
    case 'dashboard':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Rect x="3" y="3" width="7" height="7" rx="1" />
          <Rect x="14" y="3" width="7" height="7" rx="1" />
          <Rect x="14" y="14" width="7" height="7" rx="1" />
          <Rect x="3" y="14" width="7" height="7" rx="1" />
        </Svg>
      );
    case 'students':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <Circle cx="9" cy="7" r="4" />
          <Path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <Path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </Svg>
      );
    case 'attendance':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M9 11l3 3L22 4" />
          <Path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </Svg>
      );
    case 'calendar':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <Line x1="16" y1="2" x2="16" y2="6" />
          <Line x1="8" y1="2" x2="8" y2="6" />
          <Line x1="3" y1="10" x2="21" y2="10" />
        </Svg>
      );
    case 'results':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Circle cx="12" cy="8" r="7" />
          <Polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
        </Svg>
      );
    case 'admin':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </Svg>
      );
    case 'profile':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <Circle cx="12" cy="7" r="4" />
        </Svg>
      );
    case 'logout':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <Polyline points="16 17 21 12 16 7" />
          <Line x1="21" y1="12" x2="9" y2="12" />
        </Svg>
      );
    case 'close':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Line x1="18" y1="6" x2="6" y2="18" />
          <Line x1="6" y1="6" x2="18" y2="18" />
        </Svg>
      );
    default:
      return null;
  }
}

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function NavDrawer({ visible, onClose }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme, isDark, colors, setTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const animSlide = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const animFade = useRef(new Animated.Value(0)).current;

  const isNative = Platform.OS !== 'web';

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(animSlide, {
          toValue: 0,
          duration: 250,
          useNativeDriver: isNative,
        }),
        Animated.timing(animFade, {
          toValue: 1,
          duration: 250,
          useNativeDriver: isNative,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(animSlide, {
          toValue: -DRAWER_WIDTH,
          duration: 200,
          useNativeDriver: isNative,
        }),
        Animated.timing(animFade, {
          toValue: 0,
          duration: 200,
          useNativeDriver: isNative,
        }),
      ]).start();
    }
  }, [visible, animSlide, animFade, isNative]);

  function handleNavigate(route) {
    onClose();
    setTimeout(() => {
      router.push(route);
    }, 100);
  }

  function handleLogout() {
    onClose();
    setTimeout(() => {
      logout();
    }, 100);
  }

  if (!visible) return null;

  const navItems = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard',
      active: pathname === '/dashboard' || pathname === '/',
      show: true,
    },
    {
      key: 'students',
      label: 'Students',
      icon: 'students',
      route: '/students',
      active: pathname.startsWith('/students'),
      show: user?.role === 'admin' || user?.role === 'faculty',
    },
    {
      key: 'attendance',
      label: 'Attendance',
      icon: 'attendance',
      route: '/attendance',
      active: pathname.startsWith('/attendance'),
      show: true,
    },
    {
      key: 'calendar',
      label: 'Calendar',
      icon: 'calendar',
      route: '/calendar',
      active: pathname.startsWith('/calendar'),
      show: true,
    },
    {
      key: 'results',
      label: 'Results',
      icon: 'results',
      route: '/results',
      active: pathname.startsWith('/results'),
      show: true,
    },
    {
      key: 'admin',
      label: 'Admin Panel',
      icon: 'admin',
      route: '/admin',
      active: pathname.startsWith('/admin'),
      show: user?.role === 'admin',
    },
    {
      key: 'profile',
      label: 'My Profile',
      icon: 'profile',
      route: '/profile',
      active: pathname.startsWith('/profile'),
      show: true,
    },
  ];

  const roleBadgeColor =
    user?.role === 'admin'
      ? { bg: '#FCECE9', text: '#C2412D' }
      : user?.role === 'faculty'
        ? { bg: '#EAF2FA', text: '#2A6F97' }
        : { bg: '#E6F5EA', text: '#2D7D46' };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        {/* Dimmed backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: animFade }]}>
          <Pressable style={styles.backdropPressable} onPress={onClose} />
        </Animated.View>

        {/* Sliding drawer panel */}
        <Animated.View
          style={[
            styles.drawer,
            {
              backgroundColor: colors.background,
              borderRightColor: colors.border,
              transform: [{ translateX: animSlide }],
            },
          ]}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              {
                backgroundColor: colors.surface,
                borderBottomColor: colors.border,
                paddingTop: Math.max(insets.top + 16, 56),
              },
            ]}
          >
            <View style={styles.profileRow}>
              <View style={[styles.avatar, { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                <Text style={[styles.avatarText, { color: isDark ? '#0D0D12' : '#FFFFFF' }]}>{getInitials(user?.name)}</Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: colors.text }]} numberOfLines={1}>
                  {user?.name || 'User'}
                </Text>
                <Text style={[styles.profileEmail, { color: colors.muted }]} numberOfLines={1}>
                  {user?.email || ''}
                </Text>
                <View
                  style={[
                    styles.roleBadge,
                    { backgroundColor: roleBadgeColor.bg },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleText,
                      { color: roleBadgeColor.text },
                    ]}
                  >
                    • {user?.role?.toUpperCase() || 'STUDENT'}
                  </Text>
                </View>
              </View>
            </View>

            <Pressable
              hitSlop={12}
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                pressed && { opacity: 0.6 },
              ]}
            >
              <DrawerIcon name="close" size={20} color={colors.muted} />
            </Pressable>
          </View>

          {/* Navigation Items */}
          <ScrollView
            style={[styles.navScroll, { backgroundColor: colors.background }]}
            contentContainerStyle={styles.navList}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.sectionHeader, { color: colors.mutedText }]}>NAVIGATION</Text>
            {navItems
              .filter((item) => item.show)
              .map((item) => {
                const isSelected = item.active;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => handleNavigate(item.route)}
                    style={({ pressed }) => [
                      styles.navItem,
                      isSelected && [
                        styles.navItemActive,
                        { backgroundColor: colors.pillGold, borderColor: colors.borderGold },
                      ],
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <View
                      style={[
                        styles.navIconContainer,
                        isSelected && styles.navIconContainerActive,
                      ]}
                    >
                      <DrawerIcon
                        name={item.icon}
                        color={isSelected ? colors.primary : colors.muted}
                        size={20}
                      />
                    </View>
                    <Text
                      style={[
                        styles.navLabel,
                        { color: colors.muted },
                        isSelected && [styles.navLabelActive, { color: colors.primary }],
                      ]}
                    >
                      {item.label}
                    </Text>

                    {isSelected ? (
                      <View style={[styles.activeChevronContainer, { backgroundColor: colors.pillGold, borderColor: colors.primary }]}>
                        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                          <Path d="M9 18l6-6-6-6" />
                        </Svg>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
          </ScrollView>

          {/* Modernized Bottom Footer & Sign Out */}
          <View
            style={[
              styles.footer,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                paddingBottom: Math.max(insets.bottom + 12, 24),
              },
            ]}
          >
            {/* Theme Switcher Card */}
            <View style={[styles.themeSwitcherCard, { backgroundColor: isDark ? '#14141A' : '#F5EFE7', borderColor: colors.border }]}>
              <Text style={[styles.themeSwitcherLabel, { color: colors.mutedText }]}>THEME</Text>
              <View style={[styles.themeTogglePill, { backgroundColor: isDark ? '#0D0D12' : '#ECE5DB' }]}>
                <Pressable
                  onPress={() => setTheme('light')}
                  style={[
                    styles.themeToggleOption,
                    !isDark && [styles.themeToggleOptionActive, { backgroundColor: '#FFFFFF' }],
                  ]}
                >
                  <Text style={[styles.themeOptionText, !isDark ? { color: '#B85D36', fontWeight: '800' } : { color: colors.muted }]}>
                    ☀️ Light
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setTheme('dark')}
                  style={[
                    styles.themeToggleOption,
                    isDark && [styles.themeToggleOptionActive, { backgroundColor: '#F5B82E' }],
                  ]}
                >
                  <Text style={[styles.themeOptionText, isDark ? { color: '#0D0D12', fontWeight: '900' } : { color: colors.muted }]}>
                    🌙 Dark Gold
                  </Text>
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={handleLogout}
              style={({ pressed }) => [
                styles.logoutButton,
                pressed && { opacity: 0.85, backgroundColor: '#FDECE9' },
              ]}
            >
              <View style={styles.logoutIconBadge}>
                <DrawerIcon name="logout" color="#C2412D" size={16} />
              </View>
              <Text style={styles.logoutText}>Sign Out</Text>
            </Pressable>
            <View style={styles.footerBranding}>
              <Image
                source={require('../assets/nexora-logo.jpg')}
                style={styles.footerLogo}
                resizeMode="contain"
              />
              <Text style={[styles.footerBrand, { color: colors.primary }]}>NEXORA • Attendance Portal</Text>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  backdropPressable: {
    flex: 1,
  },
  drawer: {
    width: DRAWER_WIDTH,
    height: '100%',
    backgroundColor: '#111116',
    borderRightWidth: 1,
    borderRightColor: '#202028',
    display: 'flex',
    flexDirection: 'column',
    elevation: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#20202A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#16161E',
  },
  profileRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginRight: SPACING.xs,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: '#F5B82E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#0D0D12',
    fontSize: 18,
    fontWeight: '900',
  },
  profileInfo: {
    flex: 1,
    gap: 1,
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  profileEmail: {
    color: COLORS.muted,
    fontSize: 12,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.full,
    marginTop: 3,
    backgroundColor: 'rgba(245, 184, 46, 0.15)',
  },
  roleText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: '#F5B82E',
  },
  closeButton: {
    padding: 6,
    borderRadius: RADII.full,
    backgroundColor: '#20202A',
    borderWidth: 1,
    borderColor: '#2D2D3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navScroll: {
    flex: 1,
    backgroundColor: '#111116',
  },
  navList: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    gap: 4,
  },
  sectionHeader: {
    color: COLORS.mutedText,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    paddingHorizontal: SPACING.sm,
    paddingBottom: SPACING.xs,
    paddingTop: SPACING.xs,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    gap: 12,
  },
  navItemActive: {
    backgroundColor: 'rgba(245, 184, 46, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 184, 46, 0.3)',
  },
  navIconContainer: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconContainerActive: {
    transform: [{ scale: 1.05 }],
  },
  navLabel: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  navLabelActive: {
    color: '#F5B82E',
    fontWeight: '800',
  },
  activeChevronContainer: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(245, 184, 46, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F5B82E',
  },
  footer: {
    paddingHorizontal: SPACING.md,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: SPACING.sm,
  },
  themeSwitcherCard: {
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  themeSwitcherLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    textAlign: 'center',
  },
  themeTogglePill: {
    flexDirection: 'row',
    borderRadius: RADII.full,
    padding: 3,
    gap: 4,
  },
  themeToggleOption: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeToggleOptionActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  themeOptionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  logoutIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  footerBranding: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    gap: 2,
  },
  footerLogo: {
    width: 120,
    height: 38,
    borderRadius: 6,
  },
  footerBrand: {
    color: '#F5B82E',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});
