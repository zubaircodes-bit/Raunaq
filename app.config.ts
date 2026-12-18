import { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Raunaq',
  slug: 'raunaq',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#8B5CF6',
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.raunaq.app',
    infoPlist: {
      NSCameraUsageDescription: 'This app does not use the camera.',
      NSPhotoLibraryUsageDescription: 'This app does not access photos.',
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#8B5CF6',
    },
    package: 'com.raunaq.app',
    permissions: [],
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-secure-store',
    'expo-notifications',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#8B5CF6',
        image: './assets/splash.png',
        imageWidth: 200,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: 'your-project-id',
    },
  },
  owner: 'your-username',
};

export default config;