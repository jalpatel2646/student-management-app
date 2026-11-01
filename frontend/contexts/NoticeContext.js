import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const NoticeContext = createContext(null);
const NOTICE_DURATION_MS = 4500;

export function NoticeProvider({ children }) {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timeoutId = setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
    return () => clearTimeout(timeoutId);
  }, [notice]);

  const showNotice = useCallback((message, type = 'success') => {
    setNotice({
      message,
      type,
      id: Date.now(),
    });
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo(() => ({
    notice,
    showNotice,
    clearNotice,
  }), [notice, showNotice, clearNotice]);

  return (
    <NoticeContext.Provider value={value}>
      {children}
    </NoticeContext.Provider>
  );
}

export function useNotice() {
  const context = useContext(NoticeContext);

  if (!context) {
    throw new Error('useNotice must be used inside NoticeProvider');
  }

  return context;
}
