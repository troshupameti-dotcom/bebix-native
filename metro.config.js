const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Skedat në iPhone: PagerView-i native (TabView i SwiftUI) ndalej mes dy skedave, dhe pager-i JavaScript i tab-view
// lëvizte faqen bashkë me rreshtat e recetave. Në iOS përdoret pager-i ynë mbi ScrollView-in native (18 dhjetor).
const resolveDefault = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    platform === "ios" &&
    /^\.\/Pager(\.js)?$/.test(moduleName) &&
    context.originModulePath.includes(`${path.sep}react-native-tab-view${path.sep}`)
  ) {
    return { type: "sourceFile", filePath: path.join(__dirname, "components", "navigation", "NativeScrollPager.tsx") };
  }
  return (resolveDefault ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
