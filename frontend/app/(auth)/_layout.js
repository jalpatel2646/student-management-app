import { Redirect, Stack } from 'expo-router';
import LoadingState from '../../src/components/LoadingState';
import { useAuth } from '../../src/contexts/AuthContext';

export default function AuthLayout() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <LoadingState fullScreen message="Loading..." />;
  }

  if (status === 'authenticated') {
    return <Redirect href="/dashboard" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
    />
  );
}
