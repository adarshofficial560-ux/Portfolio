import React, { createContext, useContext, useEffect, useState } from 'react';

export type LoaderPhase = 'loading' | 'flip' | 'reveal' | 'done';
export type TransitionPhase = 'idle' | 'cover' | 'reveal';
export type ThemeMode = 'dark' | 'light';

interface AppStateContextValue {
  loaderPhase: LoaderPhase;
  setLoaderPhase: (p: LoaderPhase) => void;
  transitionPhase: TransitionPhase;
  setTransitionPhase: (p: TransitionPhase) => void;
  pageRevealed: boolean;
  setPageRevealed: (v: boolean) => void;
  logo3dReady: boolean;
  setLogo3dReady: (v: boolean) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loaderPhase, setLoaderPhase] = useState<LoaderPhase>('loading');
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('idle');
  const [pageRevealed, setPageRevealed] = useState(true);
  const [logo3dReady, setLogo3dReady] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem('ak-theme') === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('ak-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <AppStateContext.Provider
      value={{
        loaderPhase,
        setLoaderPhase,
        transitionPhase,
        setTransitionPhase,
        pageRevealed,
        setPageRevealed,
        logo3dReady,
        setLogo3dReady,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}

export function useContentReady() {
  const { loaderPhase, pageRevealed } = useAppState();
  return (loaderPhase === 'reveal' || loaderPhase === 'done') && pageRevealed;
}

export function useIntroDelay() {
  const { loaderPhase } = useAppState();
  return loaderPhase === 'reveal' ? 0.35 : 0;
}
