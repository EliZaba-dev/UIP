const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Drizzle migrations are .sql files that the app bundles and runs at start-up.
config.resolver.sourceExts.push('sql');

// expo-sqlite's web build ships a .wasm file. The app targets phones, but without
// this Metro cannot even bundle the web version (e.g. when pressing "w" in the terminal).
config.resolver.assetExts.push('wasm');

module.exports = config;
