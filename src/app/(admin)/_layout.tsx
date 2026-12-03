import { Redirect, Stack } from 'expo-router';

import { guards, useAuth } from '@/features/auth';
import { stackOptions } from '@/navigation/screenOptions';
import { useAppTheme } from '@/theme';

/**
 * Staff-only area. The root layout already wraps this group in Stack.Protected; this check is
 * a second line in case the group is reached by a deep link while the role is changing.
 * Real enforcement is RLS (public.is_staff()) on every table.
 */
export default function AdminLayout() {
  const theme = useAppTheme();
  const { status, isStaff } = useAuth();

  if (!guards.staff(status, isStaff)) return <Redirect href="/" />;

  return (
    <Stack screenOptions={stackOptions(theme)}>
      <Stack.Screen name="(menu)" options={{ headerShown: false }} />
      <Stack.Screen name="tickets/[id]" />
    </Stack>
  );
}
