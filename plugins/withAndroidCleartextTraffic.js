/**
 * Expo config plugin để cho phép cleartext (HTTP) traffic trên Android
 * Giải quyết vấn đề không thể kết nối đến server HTTP khi build APK
 * 
 * Plugin này sẽ thêm android:usesCleartextTraffic="true" vào AndroidManifest.xml
 */
const { withAndroidManifest } = require('@expo/config-plugins');

const withAndroidCleartextTraffic = (config) => {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    const { manifest } = androidManifest;

    if (!manifest.application) {
      manifest.application = [{}];
    }

    const application = manifest.application[0];
    
    // Thêm usesCleartextTraffic="true" vào application tag
    if (!application.$) {
      application.$ = {};
    }
    
    application.$['android:usesCleartextTraffic'] = 'true';

    return config;
  });
};

module.exports = withAndroidCleartextTraffic;

