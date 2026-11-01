import { Redirect } from 'expo-router';
import LoadingState from '../components/LoadingState';
import { useAuth } from '../contexts/AuthContext';

export default function IndexScreen() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <LoadingState fullScreen message="Restoring your session..." />;
  }

  return (
    <Redirect href={status === 'authenticated' ? '/dashboard' : '/login'} />
  );
}
