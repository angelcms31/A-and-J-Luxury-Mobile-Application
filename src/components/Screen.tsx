import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useAppTheme } from '@/theme';

interface ScreenProps extends PropsWithChildren {
  /** Screens under a navigator header only need the bottom edge. */
  edges?: Edge[];
}

export function Screen({ children, edges = ['bottom'] }: ScreenProps) {
  const { colors, spacing } = useAppTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
