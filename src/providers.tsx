import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@raunaq:theme';

export function ThemeProvider({ children, initialTheme }: { children: ReactNode; initialTheme?: ThemeMode }) {
  const systemTheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme ?? 'system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(systemTheme ?? 'light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadTheme();
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const resolved = theme === 'system' ? (systemTheme ?? 'light') : theme;
    setResolvedTheme(resolved);
  }, [theme, systemTheme, mounted]);

  const loadTheme = async () => {
    try {
      const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (stored && (stored === 'light' || stored === 'dark' || stored === 'system')) {
        setThemeState(stored as ThemeMode);
      }
    } catch {
      // ignore
    }
  };

  const setTheme = useCallback(async (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const themes: ThemeMode[] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  }, [theme, setTheme]);

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

interface AuthContextType {
  user: { id: string; email: string; role: 'user' | 'reviewer' | 'admin' } | null;
  session: { accessToken: string; refreshToken: string } | null;
  isLoading: boolean;
  signIn: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = '@raunaq:auth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContextType['user']>(null);
  const [session, setSession] = useState<AuthContextType['session']>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed.user);
        setSession(parsed.session);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  const saveSession = async (userData: AuthContextType['user'], sessionData: AuthContextType['session']) => {
    setUser(userData);
    setSession(sessionData);
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: userData, session: sessionData }));
    } catch {
      // ignore
    }
  };

  const clearSession = async () => {
    setUser(null);
    setSession(null);
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const signIn = async (email: string) => {
    // In a real app, this would call the backend to send a code
    console.log('Sending sign-in code to:', email);
  };

  const verifyCode = async (email: string, code: string) => {
    // In a real app, this would verify the code with the backend
    console.log('Verifying code for:', email, code);
    const mockUser = { id: 'user-1', email, role: 'user' as const };
    const mockSession = { accessToken: 'mock-access-token', refreshToken: 'mock-refresh-token' };
    await saveSession(mockUser, mockSession);
  };

  const signOut = async () => {
    await clearSession();
  };

  const refreshSession = async () => {
    // In a real app, this would refresh the access token
    console.log('Refreshing session');
  };

  return (
    <AuthContext.Provider value={{ user, session, isLoading, signIn, verifyCode, signOut, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function Providers({ children, initialTheme }: { children: ReactNode; initialTheme?: ThemeMode }) {
  return (
    <ThemeProvider initialTheme={initialTheme}>
      <AuthProvider>
        {children}
      </AuthProvider>
    </ThemeProvider>
  );
}