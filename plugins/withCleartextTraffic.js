const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withCleartextTraffic(config) {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    const app = androidManifest.manifest.application[0];

    app.$['android:usesCleartextTraffic'] = 'true';

    const permissions = androidManifest.manifest['uses-permission'] || [];
    const needed = [
      'android.permission.ACCESS_NETWORK_STATE',
      'android.permission.INTERNET',
    ];

    for (const perm of needed) {
      if (!permissions.some((p) => p.$['android:name'] === perm)) {
        permissions.push({ $: { 'android:name': perm } });
      }
    }
    androidManifest.manifest['uses-permission'] = permissions;

    return config;
  });
};
