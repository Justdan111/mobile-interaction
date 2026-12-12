const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);
// Metro's own file watcher; a broken watchman install otherwise leaves fast refresh silently dead.
config.resolver.useWatchman = false;
module.exports = withNativeWind(config, { input: './global.css' });
