// Metro: Expo's monorepo defaults (watches the repo root, so ../../src — the shared contract — bundles) + NativeWind.
const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')

const config = getDefaultConfig(__dirname)
module.exports = withNativeWind(config, { input: './global.css' })
