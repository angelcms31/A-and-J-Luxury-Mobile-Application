import { useAppTheme } from '@/theme';

import { Text } from './Text';

export function ErrorText({ error }: { error: unknown }) {
  const { colors } = useAppTheme();
  if (!error) return null;
  const message = error instanceof Error ? error.message : String(error);
  return (
    <Text variant="small" style={{ color: colors.error }}>
      {message}
    </Text>
  );
}
