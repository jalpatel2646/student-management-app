import { Redirect, Tabs } from 'expo-router';
import LoadingState from '../../components/LoadingState';
import { COLORS, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

export default function AppLayout() {
  const { status, user } = useAuth();

  if (status === 'loading') {
    return <LoadingState fullScreen message="Loading your workspace..." />;
  }

  if (status !== 'authenticated') {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
        tabBarLabelStyle: {
          fontSize: TYPOGRAPHY.small,
          fontWeight: '700',
        },
        sceneStyle: {
          backgroundColor: COLORS.background,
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
  );
}
