import { Stack } from 'expo-router';

import { useAppTheme } from '@/theme';

/** Sign-in flow. Prototype marks these as "bare" (no app header). */
export default function AuthLayout() {
  const { colors, fonts } = useAppTheme();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTitle: '',
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontFamily: fonts.medium },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
    </Stack>
  );
}
