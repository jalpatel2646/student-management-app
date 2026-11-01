import { Redirect, Stack } from 'expo-router';
import LoadingState from '../../components/LoadingState';
import { useAuth } from '../../contexts/AuthContext';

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
