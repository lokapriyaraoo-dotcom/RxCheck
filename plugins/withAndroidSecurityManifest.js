const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withAndroidSecurityManifest(config) {
  return withAndroidManifest(config, config => {
    const application = config.modResults.manifest.application?.[0];
    if (!application) {
      throw new Error('RxCheck Android manifest is missing its application element.');
    }

    application.$ = application.$ || {};
    application.$['android:allowBackup'] = 'false';
    application.$['android:usesCleartextTraffic'] = 'false';

    return config;
  });
};
