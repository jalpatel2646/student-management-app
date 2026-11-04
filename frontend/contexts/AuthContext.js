import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { setAuthToken, setUnauthorizedHandler } from '../services/api';
import * as authService from '../services/authService';
import {
  clearStoredSession,
  getStoredSession,
  storeSession,
} from '../services/tokenStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);

  const signOut = useCallback(async () => {
    try {
      await clearStoredSession();
    } catch {
      setAuthToken(null);
    } finally {
      setAuthToken(null);
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  const saveAuthenticatedSession = useCallback(async ({ token, user: nextUser }) => {
    await storeSession({ token, user: nextUser });
    setAuthToken(token);
    setUser(nextUser);
    setStatus('authenticated');
    return nextUser;
  }, []);

  const updateUser = useCallback(async (nextUser) => {
    setUser(nextUser);

    try {
      const session = await getStoredSession();
      if (session?.token) {
        await storeSession({ token: session.token, user: nextUser });
      }
    } catch {
      // Keep the in-memory user updated even if session persistence fails.
    }

    return nextUser;
  }, []);

  useEffect(() => {
    let isActive = true;

    async function restoreSession() {
      try {
        const session = await getStoredSession();

        if (!isActive) {
          return;
        }

        if (!session?.token || !session.user) {
          setAuthToken(null);
          setUser(null);
          setStatus('unauthenticated');
          return;
        }

        setAuthToken(session.token);
        setUser(session.user);
        setStatus('authenticated');

        try {
          const currentUser = await authService.getCurrentUser();

          if (!isActive) {
            return;
          }

          setUser(currentUser.user);
          await storeSession({ token: session.token, user: currentUser.user });
        } catch (error) {
          if (error?.status === 401) {
            await clearStoredSession().catch(() => {});
            setAuthToken(null);
            setUser(null);
            setStatus('unauthenticated');
          }
        }
      } catch {
        if (isActive) {
          setAuthToken(null);
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    }

    restoreSession();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });

    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authService.login({ email, password });
    return saveAuthenticatedSession(data);
  }, [saveAuthenticatedSession]);

  const register = useCallback(async ({ name, email, password }) => {
    const data = await authService.register({ name, email, password });
    return saveAuthenticatedSession(data);
  }, [saveAuthenticatedSession]);

  const value = useMemo(() => ({
    status,
    user,
    isAuthenticated: status === 'authenticated',
    login,
    register,
    logout: signOut,
    updateUser,
  }), [status, user, login, register, signOut, updateUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
