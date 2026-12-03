import { TextInput, View, type TextInputProps } from 'react-native';

import { useAppTheme } from '@/theme';

import { Text } from './Text';

interface TextFieldProps extends TextInputProps {
  label: string;
}

export function TextField({ label, style, ...rest }: TextFieldProps) {
  const { colors, fonts, spacing, typeScale } = useAppTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="caption" muted style={{ letterSpacing: 1, textTransform: 'uppercase' }}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor={colors.mute}
        style={[
          {
            borderWidth: 1,
            borderColor: colors.control,
            backgroundColor: colors.bg2,
            color: colors.ink,
            fontFamily: fonts.regular,
            fontSize: typeScale.body,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
          },
          style,
        ]}
        {...rest}
      />
    </View>
  );
}
