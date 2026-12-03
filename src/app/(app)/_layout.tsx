import { Stack } from 'expo-router';

import { guards, useAuth } from '@/features/auth';
import { stackOptions } from '@/navigation/screenOptions';
import { useAppTheme } from '@/theme';

/**
 * Customer area. (menu) holds the drawer screens; the rest are pushed on this stack.
 * Guests can browse; screens that need an account sit inside Stack.Protected.
 */
export default function AppLayout() {
  const theme = useAppTheme();
  const { status } = useAuth();

  return (
    <Stack screenOptions={stackOptions(theme)}>
      <Stack.Screen name="(menu)" options={{ headerShown: false }} />

      {/* guest-friendly */}
      <Stack.Screen name="shop/search" />
      <Stack.Screen name="shop/brands" />
      <Stack.Screen name="shop/brand/[name]" />
      <Stack.Screen name="shop/collection/[handle]" />
      <Stack.Screen name="p/[id]" />
      <Stack.Screen name="discover" />
      <Stack.Screen name="info/[slug]" />

      {/* account required */}
      <Stack.Protected guard={guards.signedIn(status)} redirectTo="/login">
        <Stack.Screen name="inquire/[id]" />
        <Stack.Screen name="activity/[id]" />
        <Stack.Screen name="consignform" />
        <Stack.Screen name="layaway" />
        <Stack.Screen name="viewing" />
        <Stack.Screen name="support/new" />
        <Stack.Screen name="ticket/[id]" />
      </Stack.Protected>
    </Stack>
  );
}
