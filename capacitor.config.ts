import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sanjaytrading.b2b',
  appName: 'Sanjay Trading B2B',
  webDir: 'public',
  server: {
    url: process.env.CAPACITOR_SERVER_URL || 'http://10.0.2.2:3000',
    cleartext: process.env.CAPACITOR_SERVER_URL ? false : true,
  },
};

export default config;
