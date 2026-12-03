module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // Reanimated 4 requires the worklets plugin; it must stay last.
  plugins: ['react-native-worklets/plugin'],
};
