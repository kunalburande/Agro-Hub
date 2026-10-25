const { getDefaultConfig } = require('expo/metro-config');

module.exports = (() => {
  const config = getDefaultConfig(__dirname);
  
  // Add custom configuration here if needed
  config.resolver.assetExts.push('cjs');
  
  return config;
})();