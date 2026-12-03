import type { Session } from '@supabase/supabase-js';
import { useQuery } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { isSupabaseConfigured } from '@/config/env';
import { queryKeys, supabase, unwrap, type Profile } from '@/lib/supabase';

import { useGuestStore } from './guestStore';
import { normalizePhMobile } from './phone';

/**
 * loading  - restoring the session
 * signedOut - no session, not browsing as guest -> (auth) screens
 * guest    - browse only: catalog, search, reels/live, Ava. No cart, consign, support...
 * signedIn - customer or staff (see isStaff)
 */
export type AuthStatus = 'loading' | 'signedOut' | 'guest' | 'signedIn';

interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  profile: Profile | null;
  /** Route guard only. Real enforcement is RLS on the server. */
  isStaff: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  /** Resolves true when the user must confirm the emailed code before a session starts. */
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<boolean>;
  /** Email sign-up confirmation code (the prototype's "verify" step). */
  verifyEmailCode: (email: string, code: string) => Promise<void>;
  sendPhoneCode: (phone: string) => Promise<void>;
  verifyPhoneCode: (phone: string, code: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  continueAsGuest: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toE164(phone: string) {
  const e164 = normalizePhMobile(phone);
  if (!e164) throw new Error('Enter a PH mobile number, e.g. 0917 123 4567');
  return e164;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [restoring, setRestoring] = useState(isSupabaseConfigured);
  const isGuest = useGuestStore((s) => s.isGuest);
  const setGuest = useGuestStore((s) => s.setGuest);
  const guestHydrated = useGuestStore.persist.hasHydrated();
  const [, forceRender] = useState(0);

  useEffect(() => {
    // re-render once the persisted guest flag has loaded
    if (!guestHydrated) {
      return useGuestStore.persist.onFinishHydration(() => forceRender((n) => n + 1));
    }
  }, [guestHydrated]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .finally(() => setRestoring(false));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next) setGuest(false);
    });
    return () => data.subscription.unsubscribe();
  }, [setGuest]);

  const userId = session?.user.id;
  const profileQuery = useQuery({
    queryKey: queryKeys.profile(userId ?? 'none'),
    enabled: Boolean(userId),
    queryFn: () => unwrap(supabase.from('profiles').select('*').eq('id', userId!).single()),
  });

  const status: AuthStatus =
    restoring || !guestHydrated || (session && profileQuery.isPending)
      ? 'loading'
      : session
        ? 'signedIn'
        : isGuest
          ? 'guest'
          : 'signedOut';

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim() } },
    });
    if (error) throw error;
    return !data.session;
  }, []);

  const verifyEmailCode = useCallback(async (email: string, code: string) => {
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code,
      type: 'email',
    });
    if (error) throw error;
  }, []);

  const sendPhoneCode = useCallback(async (phone: string) => {
    const { error } = await supabase.auth.signInWithOtp({ phone: toE164(phone) });
    if (error) throw error;
  }, []);

  const verifyPhoneCode = useCallback(async (phone: string, code: string) => {
    const { error } = await supabase.auth.verifyOtp({
      phone: toE164(phone),
      token: code,
      type: 'sms',
    });
    if (error) throw error;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (error) throw error;
  }, []);

  const continueAsGuest = useCallback(() => setGuest(true), [setGuest]);

  const signOut = useCallback(async () => {
    setGuest(false);
    if (isSupabaseConfigured) await supabase.auth.signOut();
    setSession(null);
  }, [setGuest]);

  const profile = profileQuery.data ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      session,
      profile,
      isStaff: status === 'signedIn' && profile?.role === 'staff',
      signInWithPassword,
      signUpWithEmail,
      verifyEmailCode,
      sendPhoneCode,
      verifyPhoneCode,
      resetPassword,
      continueAsGuest,
      signOut,
    }),
    [
      status,
      session,
      profile,
      signInWithPassword,
      signUpWithEmail,
      verifyEmailCode,
      sendPhoneCode,
      verifyPhoneCode,
      resetPassword,
      continueAsGuest,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
