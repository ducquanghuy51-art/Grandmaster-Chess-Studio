import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ducquanghuy51.grandmasterchessstudio',
  appName: 'Grandmaster Chess Studio',
  webDir: 'dist',
  android: { allowMixedContent: false },
  plugins: {
    SystemBars: { style: 'DARK', insetsHandling: 'css', initialViewportFitValueHint: 'cover' },
    SplashScreen: {
      backgroundColor: '#101522',
      launchShowDuration: 700,
      showSpinner: false,
      androidScaleType: 'CENTER_INSIDE',
    },
  },
};
export default config;
