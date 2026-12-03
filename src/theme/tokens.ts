/**
 * Design tokens taken from the prototype's CSS variables
 * (prototype4-update1/index.html, :root[data-theme=dark] / :root[data-theme=light]).
 * Dark is the brand default; light is the "Appearance" alternative.
 */
export type ColorScheme = 'light' | 'dark';

export interface Palette {
  /** page background (--bg) */
  bg: string;
  /** raised surface: cards, inputs (--bg2) */
  bg2: string;
  /** second raised surface (--bg3) */
  bg3: string;
  /** main text (--ink) */
  ink: string;
  /** secondary text (--mute) */
  mute: string;
  /** brand accent (--gold). In light mode the prototype uses black as the accent. */
  accent: string;
  /** lighter accent (--gold2) */
  accent2: string;
  /** hairlines and borders (--line) */
  line: string;
  /** form control borders (--ctl) */
  control: string;
  /** text on a filled accent button (--on-btn) */
  onAccent: string;
  /** error text (--err) */
  error: string;
  /** success text (--ok) */
  success: string;
  /** accent tint for selected rows (--acc-a13) */
  accentTint: string;
  /** translucent badge background (--gcount-bg) */
  overlay: string;
}

export const palettes: Record<ColorScheme, Palette> = {
  dark: {
    bg: '#0b0b0c',
    bg2: '#131315',
    bg3: '#1c1c1f',
    ink: '#efe8da',
    mute: '#a39d90',
    accent: '#e4d266',
    accent2: '#f1e69b',
    line: 'rgba(228,210,102,0.24)',
    control: 'rgba(228,210,102,0.24)',
    onAccent: '#0b0b0c',
    error: '#ee8a79',
    success: '#8fd19a',
    accentTint: '#e4d26622',
    overlay: '#0b0b0cc0',
  },
  light: {
    bg: '#ffffff',
    bg2: '#f5f3ef',
    bg3: '#f1eee8',
    ink: '#1b1b1b',
    mute: '#6f6c66',
    accent: '#000000',
    accent2: '#1b1b1b',
    line: '#e8e5df',
    control: '#cfcbc3',
    onAccent: '#ffffff',
    error: '#b3261e',
    success: '#2e6b3a',
    accentTint: '#0000000d',
    overlay: '#ffffffd9',
  },
};

/** The brand gold, for places that stay gold in both schemes (notification color, splash). */
export const BRAND_GOLD = '#e4d266';

/** Prototype uses Poppins for both display (--disp) and UI (--ui) text. */
export const fonts = {
  light: 'Poppins_300Light',
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  italic: 'Poppins_400Regular_Italic',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** The prototype is square-edged (no border radius on buttons and cards). */
export const radius = { none: 0, sm: 2, pill: 999 } as const;

export const typeScale = {
  caption: 11,
  small: 13,
  body: 15,
  title: 20,
  display: 28,
} as const;

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  fonts: typeof fonts;
  spacing: typeof spacing;
  radius: typeof radius;
  typeScale: typeof typeScale;
}

export const makeTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: palettes[scheme],
  fonts,
  spacing,
  radius,
  typeScale,
});
