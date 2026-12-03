import type { Theme } from '@/theme';

/** Shared header styling (prototype top bar: bg, ink, Poppins). */
function header({ colors, fonts }: Theme) {
  return {
    headerShadowVisible: false,
    headerStyle: { backgroundColor: colors.bg },
    headerTintColor: colors.ink,
    headerTitleStyle: { fontFamily: fonts.medium },
  } as const;
}

export function stackOptions(theme: Theme) {
  return { ...header(theme), contentStyle: { backgroundColor: theme.colors.bg } } as const;
}

export function drawerOptions(theme: Theme) {
  const { colors, fonts } = theme;
  return {
    ...header(theme),
    sceneStyle: { backgroundColor: colors.bg },
    drawerStyle: { backgroundColor: colors.bg2 },
    drawerActiveTintColor: colors.accent,
    drawerInactiveTintColor: colors.ink,
    drawerActiveBackgroundColor: colors.accentTint,
    drawerLabelStyle: { fontFamily: fonts.regular },
  } as const;
}
