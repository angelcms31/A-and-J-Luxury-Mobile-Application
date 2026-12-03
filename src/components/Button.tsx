import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { useAppTheme } from '@/theme';

import { Text } from './Text';

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  /** filled = accent background (prototype `.btn.f`); outline = bordered (prototype `.btn`) */
  kind?: 'filled' | 'outline';
}

export function Button({ label, kind = 'filled', style, disabled, ...rest }: ButtonProps) {
  const { colors, fonts, spacing } = useAppTheme();
  const filled = kind === 'filled';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={(state) => [
        styles.base,
        {
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
          backgroundColor: filled ? colors.accent : 'transparent',
          borderColor: filled ? colors.accent : colors.control,
          opacity: disabled ? 0.4 : state.pressed ? 0.8 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Text
        variant="small"
        style={{
          fontFamily: fonts.medium,
          color: filled ? colors.onAccent : colors.ink,
          letterSpacing: 1,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
