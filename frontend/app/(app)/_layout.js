import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Redirect, Tabs, usePathname } from 'expo-router';
import AppHeader from '../../src/components/AppHeader';
import FloatingNav from '../../src/components/FloatingNav';
import LoadingState from '../../src/components/LoadingState';
import NavDrawer from '../../src/components/NavDrawer';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { COLORS } from '../../src/constants/theme';

function getTitle(pathname) {
  if (!pathname || pathname === '/' || pathname === '/dashboard') return 'Dashboard';
  if (pathname.startsWith('/students/new')) return 'Add Student';
  if (pathname.includes('/students/') && pathname.endsWith('/edit')) return 'Edit Student';
  if (pathname.includes('/students/')) return 'Student Profile';
  if (pathname.startsWith('/students')) return 'Students';
  if (pathname.startsWith('/attendance')) return 'Attendance';
  if (pathname.startsWith('/calendar')) return 'Academic Calendar';
  if (pathname.startsWith('/results')) return 'Results';
  if (pathname.startsWith('/admin')) return 'Admin Panel';
  if (pathname.startsWith('/profile')) return 'My Profile';
  return 'Student Portal';
}

export default function AppLayout() {
  const { status, user } = useAuth();
  const { colors } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  if (status === 'loading') {
    return <LoadingState fullScreen message="Loading your workspace..." />;
  }

  if (status !== 'authenticated') {
    return <Redirect href="/login" />;
  }

  const currentTitle = getTitle(pathname);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title={currentTitle}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' },
          sceneStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Tabs.Screen name="dashboard" options={{ title: 'Dashboard' }} />
        <Tabs.Screen
          name="students/index"
          options={{
            title: 'Students',
            href: user?.role === 'admin' || user?.role === 'faculty' ? undefined : null,
          }}
        />
        <Tabs.Screen name="attendance" options={{ title: 'Attendance' }} />
        <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
        <Tabs.Screen name="results" options={{ title: 'Results' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
        <Tabs.Screen
          name="admin"
          options={{
            title: 'Admin',
            href: user?.role === 'admin' ? undefined : null,
          }}
        />
        <Tabs.Screen name="students/new" options={{ href: null, title: 'Add student' }} />
        <Tabs.Screen name="students/[id]/index" options={{ href: null, title: 'Student details' }} />
        <Tabs.Screen name="students/[id]/edit" options={{ href: null, title: 'Edit student' }} />
      </Tabs>

      <FloatingNav />

      <NavDrawer
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
