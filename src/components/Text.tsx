import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useAppTheme } from '@/theme';

type Variant = 'display' | 'title' | 'body' | 'small' | 'caption';

export interface TextProps extends RNTextProps {
  variant?: Variant;
  muted?: boolean;
  accent?: boolean;
}

export function Text({ variant = 'body', muted, accent, style, ...rest }: TextProps) {
  const { colors, fonts, typeScale } = useAppTheme();
  const fontFamily =
    variant === 'display' ? fonts.light : variant === 'title' ? fonts.medium : fonts.regular;
  const color = accent ? colors.accent : muted ? colors.mute : colors.ink;
  return (
    <RNText
      style={[
        { fontFamily, color, fontSize: typeScale[variant], lineHeight: typeScale[variant] * 1.4 },
        style,
      ]}
      {...rest}
    />
  );
}
