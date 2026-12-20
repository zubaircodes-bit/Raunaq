import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { fetchCurrentUser, signOut as apiSignOut, sendSignInCode } from '../lib/api';
import type { Profile } from '../types';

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
  isLoading: boolean;
  signIn: (email: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithEmailCode: (email: string) => Promise<{ success: boolean; message: string }>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toUser(profile: Profile | null, email: string): User {
  return {
    id: profile?.id ?? '',
    email,
    displayName: profile?.displayName ?? '',
    role: (profile?.role ?? 'user') as User['role'],
    blocked: profile?.blocked ?? false,
    blockReason: profile?.blockReason ?? null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session && mounted) {
          const { user: fetched } = await fetchCurrentUser().catch(() => ({ user: null }));
          if (mounted) setUser(fetched ? toUser(null, data.session.user.email ?? '') : null);
        }
      } catch {
        // no session
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    init();

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      switch (event) {
        case 'SIGNED_IN':
        case 'INITIAL_SESSION':
        case 'TOKEN_REFRESHED': {
          if (session) {
            fetchCurrentUser()
              .then(({ user: fetched }) => {
                if (mounted) setUser(fetched ? toUser(null, session.user.email ?? '') : null);
              })
              .catch(() => {
                if (mounted) setUser(null);
              });
          }
          break;
        }
        case 'SIGNED_OUT': {
          if (mounted) setUser(null);
          break;
        }
        default:
          break;
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signInWithEmailCode = useCallback(async (email: string) => {
    return sendSignInCode(email);
  }, []);

  const signIn = useCallback(async (email: string, code: string) => {
    const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error) throw new Error(error.message.includes('blocked') ? 'Account blocked' : 'Invalid code');
    if (data.session) {
      const { user: fetched } = await fetchCurrentUser().catch(() => ({ user: null }));
      setUser(fetched ? toUser(null, data.session.user.email ?? email) : null);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await apiSignOut();
    } finally {
      await supabase.auth.signOut().catch(() => {});
      setUser(null);
    }
  }, []);

  const setUserContext = useCallback((newUser: User) => {
    setUser(newUser);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isBlocked: !!user?.blocked, isLoading, signIn, signOut, signInWithEmailCode, setUser: setUserContext }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
