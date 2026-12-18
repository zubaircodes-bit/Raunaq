import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { getSessionId, setSessionId, fetchCurrentUser, signOut as apiSignOut, ApiError } from '../lib/api';

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'reviewer' | 'admin';
  blocked?: boolean;
  blockReason?: string | null;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isBlocked: boolean;
  signIn: (email: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithEmailCode: (email: string) => Promise<{ success: boolean; message: string }>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const init = async () => {
      try {
        const sessionId = getSessionId();
        if (sessionId) {
          const { user } = await fetchCurrentUser();
          setUser(user);
        }
      } catch {
        // No session
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const signInWithEmailCode = useCallback(async (email: string) => {
    const { sendSignInCode } = await import('../lib/api');
    return sendSignInCode(email);
  }, []);

  const signIn = useCallback(async (email: string, code: string) => {
    try {
      const { verifySignInCode } = await import('../lib/api');
      const result = await verifySignInCode(email, code);
      if (result.success && result.sessionId) {
        setSessionId(result.sessionId);
        if (result.user) {
          setUser(result.user);
        }
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.message.includes('blocked')) {
          throw new Error('Account blocked');
        }
        if (err.message.includes('Invalid code')) {
          throw new Error('Invalid code');
        }
      }
      throw err;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await apiSignOut();
    } finally {
      setSessionId(null);
      setUser(null);
    }
  }, []);

  const setUserContext = useCallback((newUser: User) => {
    setUser(newUser);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isBlocked: !!user?.blocked, signIn, signOut, signInWithEmailCode, setUser: setUserContext }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
