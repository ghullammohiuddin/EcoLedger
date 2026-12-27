'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { HomeIcon } from './home-icons';

interface HomeToastContextValue {
  showToast: (message: string) => void;
}

const HomeToastContext = createContext<HomeToastContextValue | null>(null);

const TOAST_DURATION_MS = 3200;

export function useHomeToast(): HomeToastContextValue {
  const ctx = useContext(HomeToastContext);
  if (!ctx) {
    throw new Error('useHomeToast must be used within a HomeToastProvider');
  }
  return ctx;
}

export function HomeToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((nextMessage: string) => {
    setMessage(nextMessage);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setMessage(null);
      timerRef.current = null;
    }, TOAST_DURATION_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <HomeToastContext.Provider value={{ showToast }}>
      {children}
      {message && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-3 rounded-eco-lg border border-sage-green bg-forest-green px-5 py-3.5 text-white shadow-xl"
        >
          <HomeIcon name="check_circle" className="h-5 w-5 shrink-0 text-pale-sage" />
          <span className="font-label text-label-lg">{message}</span>
        </div>
      )}
    </HomeToastContext.Provider>
  );
}
