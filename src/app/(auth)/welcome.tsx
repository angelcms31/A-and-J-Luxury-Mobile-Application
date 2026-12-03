import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useAuth } from '@/features/auth';
import { useAppTheme } from '@/theme';

export default function Welcome() {
  const { continueAsGuest } = useAuth();
  const { spacing } = useAppTheme();
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ gap: spacing.sm, marginTop: spacing.xxl }}>
        <Text variant="display">A&J Luxury</Text>
        <Text muted>Prototype: #/welcome</Text>
        <Text muted>TODO: welcome carousel and brand imagery from the prototype.</Text>
      </View>
      <Button label="Log in" onPress={() => router.push('/login')} />
      <Button label="Create account" kind="outline" onPress={() => router.push('/join')} />
      {/* Guarded routes re-render: the guest lands in (app) automatically. */}
      <Button label="Browse as a guest" kind="outline" onPress={continueAsGuest} />
    </Screen>
  );
}
