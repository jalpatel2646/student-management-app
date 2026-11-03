import { Redirect, Stack } from 'expo-router';
import LoadingState from '../../components/LoadingState';
import { COLORS, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

export default function AppLayout() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <LoadingState fullScreen message="Loading your workspace..." />;
  }

  if (status !== 'authenticated') {
    return <Redirect href="/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerShadowVisible: false,
        headerTintColor: COLORS.primary,
        headerTitleStyle: {
          color: COLORS.text,
          fontSize: TYPOGRAPHY.subtitle,
          fontWeight: '800',
        },
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <Stack.Screen name="admin" options={{ title: 'Admin management' }} />
      <Stack.Screen name="attendance" options={{ title: 'Attendance' }} />
      <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      <Stack.Screen name="results" options={{ title: 'Results' }} />
      <Stack.Screen name="students/index" options={{ title: 'Students' }} />
      <Stack.Screen name="students/new" options={{ title: 'Add student' }} />
      <Stack.Screen name="students/[id]/index" options={{ title: 'Student details' }} />
      <Stack.Screen name="students/[id]/edit" options={{ title: 'Edit student' }} />
    </Stack>
  );
}
