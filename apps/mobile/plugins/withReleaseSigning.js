/**
 * Signs release builds with the app's own upload key instead of the public debug key.
 *
 * The key and its passwords never live in the repo. Put these in the user-level
 * ~/.gradle/gradle.properties (or pass them with -P):
 *   ASTRO_UPLOAD_STORE_FILE=C:/path/to/astro-panchang-upload.jks
 *   ASTRO_UPLOAD_STORE_PASSWORD=...
 *   ASTRO_UPLOAD_KEY_ALIAS=astro-panchang
 *   ASTRO_UPLOAD_KEY_PASSWORD=...
 * Without them the release build falls back to the debug key (fine for local testing only).
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_CONFIG = `
        release {
            if (project.hasProperty('ASTRO_UPLOAD_STORE_FILE')) {
                storeFile file(ASTRO_UPLOAD_STORE_FILE)
                storePassword ASTRO_UPLOAD_STORE_PASSWORD
                keyAlias ASTRO_UPLOAD_KEY_ALIAS
                keyPassword ASTRO_UPLOAD_KEY_PASSWORD
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (src.includes('ASTRO_UPLOAD_STORE_FILE')) return cfg;
    // add a release signing config after the debug one
    src = src.replace(/(signingConfigs\s*\{\s*debug\s*\{[^}]*\})/, `$1${RELEASE_CONFIG}`);
    // use it for release builds when the key is configured
    src = src.replace(
      /(release\s*\{\s*(?:\/\/[^\n]*\n\s*)*)signingConfig signingConfigs\.debug/,
      "$1signingConfig project.hasProperty('ASTRO_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
    );
    cfg.modResults.contents = src;
    return cfg;
  });
};
