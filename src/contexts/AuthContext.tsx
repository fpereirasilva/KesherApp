'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session, AuthError, AuthChangeEvent } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { isSuperAdmin, DEFAULT_ADMIN_PERMISSIONS } from '@/config/superAdmins';

const supabase = createClient();

export const TEST_MODE = process.env.NEXT_PUBLIC_TEST_MODE === 'true' && process.env.NODE_ENV !== 'production';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isApproved: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected' | null;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signInWithMicrosoft: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isApproved, setIsApproved] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState<'pending' | 'approved' | 'rejected' | null>(null);

  useEffect(() => {
    let mounted = true;
    const SESSION_CACHE_KEY = 'kesher_session_cache';
    const CACHE_DURATION = 5 * 60 * 1000;
    const LOADING_TIMEOUT = 2000;

    const safetyTimeout = setTimeout(() => {
      if (mounted && loading) {
        console.warn('Auth initialization timeout - forcing loading to false');
        setLoading(false);
      }
    }, LOADING_TIMEOUT);

    if (process.env.NODE_ENV === 'development') console.info('[Kesher] Iniciando autenticacao...');

    const getCachedSession = () => {
      try {
        const cached = sessionStorage.getItem(SESSION_CACHE_KEY);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_DURATION) {
            return data;
          }
        }
      } catch (e) {
        console.error('Cache read error:', e);
      }
      return null;
    };

    const setCachedSession = (data: any) => {
      try {
        sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify({
          data,
          timestamp: Date.now()
        }));
      } catch (e) {
        console.error('Cache write error:', e);
      }
    };

    const initializeAuth = async () => {
      try {
        const cachedData = getCachedSession();

        if (cachedData && mounted) {
          setSession(cachedData.session);
          setUser(cachedData.user);
          setIsApproved(cachedData.isApproved);
          setApprovalStatus(cachedData.approvalStatus);
          setLoading(false);
        }

        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Error getting session:', error);
          if (mounted) {
            setSession(null);
            setUser(null);
            setLoading(false);
          }
          clearTimeout(safetyTimeout);
          return;
        }

        if (mounted) {
          setSession(session);
          setUser(session?.user ?? null);

          if (session?.user?.email) {
            const isSuperAdminUser = isSuperAdmin(session.user.email);

            const [, approvalResult] = await Promise.all([
              isSuperAdminUser ? ensureSuperAdmin(session.user.id, session.user.email) : Promise.resolve(),
              checkApprovalStatus(session.user.id, session.user.email)
            ]);

            if (mounted && approvalResult) {
              setCachedSession({
                session,
                user: session.user,
                isApproved: approvalResult.isApproved,
                approvalStatus: approvalResult.status
              });
            }
          }

          if (process.env.NODE_ENV === 'development') console.info('[Kesher] Autenticacao concluida');
          setLoading(false);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (mounted) {
          setSession(null);
          setUser(null);
          setLoading(false);
        }
      } finally {
        clearTimeout(safetyTimeout);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: AuthChangeEvent, session: Session | null) => {
      if (!mounted) return;

      if (process.env.NODE_ENV === 'development') console.info('[Kesher] Auth state:', event);

      if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
        sessionStorage.removeItem(SESSION_CACHE_KEY);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user?.email) {
          const isSuperAdminUser = isSuperAdmin(session.user.email);
          const [, approvalResult] = await Promise.all([
            isSuperAdminUser ? ensureSuperAdmin(session.user.id, session.user.email) : Promise.resolve(),
            checkApprovalStatus(session.user.id, session.user.email)
          ]);

          if (mounted && approvalResult && session) {
            setCachedSession({
              session,
              user: session.user,
              isApproved: approvalResult.isApproved,
              approvalStatus: approvalResult.status
            });
          }
        }
      }

      if (loading) {
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(safetyTimeout);
      subscription.unsubscribe();
    };
  }, []);

  const checkApprovalStatus = async (userId: string, email: string) => {
    if (isSuperAdmin(email)) {
      setIsApproved(true);
      setApprovalStatus('approved');
      return { isApproved: true, status: 'approved' as const };
    }

    const { data: approvalData } = await supabase
      .from('user_approval_status')
      .select('status')
      .eq('user_id', userId)
      .maybeSingle();

    if (approvalData) {
      const status = approvalData.status as 'pending' | 'approved' | 'rejected';
      const approved = status === 'approved';
      setApprovalStatus(status);
      setIsApproved(approved);
      return { isApproved: approved, status };
    } else {
      setApprovalStatus('pending');
      setIsApproved(false);
      return { isApproved: false, status: 'pending' as const };
    }
  };

  const ensureSuperAdmin = async (userId: string, email: string) => {
    const { data: existingAdmin } = await supabase
      .from('admin_users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (!existingAdmin) {
      await supabase.from('admin_users').insert({
        user_id: userId,
        email: email,
        role: 'super_admin',
        is_active: true,
        permissions: DEFAULT_ADMIN_PERMISSIONS
      });
    } else {
      await supabase
        .from('admin_users')
        .update({
          role: 'super_admin',
          is_active: true,
          permissions: DEFAULT_ADMIN_PERMISSIONS
        })
        .eq('email', email);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const getOAuthRedirectUrl = () => {
    return `${window.location.origin}/auth/callback`;
  };

  const signInWithGoogle = async (): Promise<{ error: AuthError | null }> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getOAuthRedirectUrl(),
      },
    });
    return { error: error as AuthError | null };
  };

  const signInWithMicrosoft = async (): Promise<{ error: AuthError | null }> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'azure',
      options: {
        redirectTo: getOAuthRedirectUrl(),
        scopes: 'email profile openid',
      },
    });
    return { error: error as AuthError | null };
  };

  const signOut = async () => {
    sessionStorage.removeItem('kesher_session_cache');
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, isApproved, approvalStatus, signIn, signInWithGoogle, signInWithMicrosoft, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
