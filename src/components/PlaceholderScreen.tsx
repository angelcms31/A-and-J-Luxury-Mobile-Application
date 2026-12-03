import { Link, Stack, type Href } from 'expo-router';
import { View } from 'react-native';

import { useAppTheme } from '@/theme';

import { Screen } from './Screen';
import { Text } from './Text';

export interface PlaceholderLink {
  label: string;
  href: Href;
}

interface PlaceholderScreenProps {
  title: string;
  /** Matching prototype route, e.g. "#/consignform". */
  prototype?: string;
  todo: string;
  links?: PlaceholderLink[];
  /** Extra content (e.g. auth demo buttons) shown under the TODO. */
  children?: React.ReactNode;
  /** Stack screens set their own header title; drawer screens get it from the layout. */
  setHeaderTitle?: boolean;
}

/** Temporary screen used for every route until its feature is built. */
export function PlaceholderScreen({
  title,
  prototype,
  todo,
  links = [],
  children,
  setHeaderTitle = true,
}: PlaceholderScreenProps) {
  const { colors, spacing } = useAppTheme();
  return (
    <Screen>
      {setHeaderTitle ? <Stack.Screen options={{ title }} /> : null}
      <Text variant="display">{title}</Text>
      {prototype ? (
        <Text muted variant="small">
          Prototype: {prototype}
        </Text>
      ) : null}
      <View
        style={{ borderWidth: 1, borderColor: colors.line, padding: spacing.lg, gap: spacing.xs }}
      >
        <Text variant="caption" accent style={{ letterSpacing: 1.5 }}>
          TODO
        </Text>
        <Text>{todo}</Text>
      </View>
      {children}
      {links.length ? (
        <View style={{ gap: spacing.sm }}>
          {links.map((l) => (
            <Link key={l.label} href={l.href} style={{ paddingVertical: spacing.xs }}>
              <Text accent>{l.label} →</Text>
            </Link>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
