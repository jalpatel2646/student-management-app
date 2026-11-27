import { Redirect } from 'expo-router';
import LoadingState from '../src/components/LoadingState';
import { useAuth } from '../src/contexts/AuthContext';

export default function IndexScreen() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <LoadingState fullScreen message="Restoring your session..." />;
  }

  return (
    <Redirect href={status === 'authenticated' ? '/dashboard' : '/login'} />
  );
}
