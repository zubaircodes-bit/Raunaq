import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { fetchCurrentUser, signOut as apiSignOut, sendSignInCode, verifySignInCode } from '../lib/api';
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
    blocked: false,
    blockReason: null,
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

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session) {
        fetchCurrentUser()
          .then(({ user }) => {
            if (mounted) setUser(user ? toUser(null, session.user.email ?? '') : null);
          })
          .catch(() => {
            if (mounted) setUser(null);
          });
      } else if (mounted) {
        setUser(null);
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
    const result = await verifySignInCode(email, code);
    if (result.success) {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        try {
          const { user: fetched } = await fetchCurrentUser();
          if (fetched) setUser(toUser(null, data.session.user.email ?? email));
          else setUser({ id: data.session.user.id, email, displayName: '', role: 'user', blocked: false, blockReason: null });
        } catch {
          setUser({ id: data.session.user.id, email, displayName: '', role: 'user', blocked: false, blockReason: null });
        }
      }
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
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isBlocked: !!user?.blocked, signIn, signOut, signInWithEmailCode, setUser: setUserContext }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
