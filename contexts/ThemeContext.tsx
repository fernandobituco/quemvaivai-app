import React, {
    createContext,
    useContext,
    useMemo,
    useState,
} from 'react';

import { getTheme } from '../theme';

type ThemeMode = 'light' | 'dark';

type ThemeContextData = {
  mode: ThemeMode;
  toggleTheme: () => void;
  theme: ReturnType<typeof getTheme>;
};

const ThemeContext = createContext<ThemeContextData | undefined>(
  undefined
);

export const useThemeMode = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useThemeMode must be used inside ThemeContextProvider'
    );
  }

  return context;
};

type ThemeContextProviderProps = {
  children: React.ReactNode;
};

export const ThemeContextProvider = ({
  children,
}: ThemeContextProviderProps) => {
  const [mode, setMode] = useState<ThemeMode>('light');

  const toggleTheme = () => {
    setMode((previous) =>
      previous === 'light' ? 'dark' : 'light'
    );
  };

  const theme = useMemo(() => getTheme(mode), [mode]);

  return (
    <ThemeContext.Provider
      value={{
        toggleTheme,
        mode,
        theme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};