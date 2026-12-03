import { View } from 'react-native';

import { useAuth } from '@/features/auth';
import { useThemeStore, type ThemePreference } from '@/stores/theme';
import { useAppTheme } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

const OPTIONS: ThemePreference[] = ['system', 'light', 'dark'];

/** Appearance switch + log out, shared by customer settings and the staff dashboard. */
export function AccountActions() {
  const { signOut, status } = useAuth();
  const { spacing } = useAppTheme();
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);

  return (
    <View style={{ gap: spacing.md }}>
      <Text variant="caption" muted style={{ letterSpacing: 1 }}>
        APPEARANCE
      </Text>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {OPTIONS.map((o) => (
          <Button
            key={o}
            label={o}
            kind={preference === o ? 'filled' : 'outline'}
            onPress={() => setPreference(o)}
            style={{ flex: 1 }}
          />
        ))}
      </View>
      <Button
        kind="outline"
        label={status === 'guest' ? 'Exit guest mode' : 'Log out'}
        onPress={signOut}
      />
    </View>
  );
}
