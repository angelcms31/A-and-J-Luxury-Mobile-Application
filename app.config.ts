import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * App config. Public runtime values are read from EXPO_PUBLIC_* env vars in src/config/env.ts
 * (Expo inlines them at build time). Only build-time values are read here.
 *
 * Local dev: copy .env.example to .env.
 * EAS builds: set the same variables as EAS environment variables (see README).
 */
const IS_DEV_VARIANT = process.env.APP_VARIANT === 'development';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: IS_DEV_VARIANT ? 'A&J Luxury (Dev)' : 'A&J Luxury',
  slug: 'aj-luxury',
  owner: process.env.EAS_OWNER || undefined,
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  scheme: 'ajluxury',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#0b0b0c',
  ios: {
    supportsTablet: false,
    bundleIdentifier: IS_DEV_VARIANT ? 'com.ajluxury.app.dev' : 'com.ajluxury.app',
  },
  android: {
    // TODO(client): confirm the final application id before the first production build.
    package: IS_DEV_VARIANT ? 'com.ajluxury.app.dev' : 'com.ajluxury.app',
    adaptiveIcon: {
      backgroundColor: '#0b0b0c',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#ffffff',
        image: './assets/splash-icon.png',
        imageWidth: 120,
        dark: { backgroundColor: '#0b0b0c', image: './assets/splash-icon.png' },
      },
    ],
    'expo-status-bar',
    'expo-font',
    'expo-image',
    ['expo-notifications', { color: '#e4d266' }],
    [
      'expo-image-picker',
      {
        photosPermission:
          'A&J Luxury uses your photos so you can add pictures of items you consign.',
        cameraPermission: 'A&J Luxury uses your camera so you can photograph items you consign.',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID || undefined,
    },
  },
});
