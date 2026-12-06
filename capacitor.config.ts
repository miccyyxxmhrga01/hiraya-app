import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.hiraya.daily',
  appName: 'Hiraya',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_hiraya',
      iconColor: '#1758b0',
    },
  },
};

export default config;
