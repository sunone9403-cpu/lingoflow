import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.lingoflow.english',
  appName: '语脉英语',
  webDir: 'dist',
  ios: {
    contentInset: 'never',
    scrollEnabled: true,
    preferredContentMode: 'mobile',
    backgroundColor: '#F6F4EF',
  },
}

export default config
