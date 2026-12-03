import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { env, isSupabaseConfigured } from '@/config/env';

import type { Database } from './database.types';

if (!isSupabaseConfigured) {
  console.warn(
    '[supabase] EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_KEY not set. ' +
      'Auth and app-only features will not work (the mock catalog still does).',
  );
}

/**
 * Supabase client for app-only features (auth, consignments, layaway, viewings, support,
 * FAQ, live claims, push tokens, notifications). Never used for catalog or orders.
 */
export const supabase = createClient<Database>(
  env.supabase.url || 'http://127.0.0.1:54321',
  env.supabase.key || 'missing-key',
  {
    auth: {
      storage: Platform.OS === 'web' ? undefined : AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

// Refresh the session only while the app is in the foreground (Supabase's React Native guidance).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
