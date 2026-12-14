const fs = require("fs");
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Skedat në iPhone: react-native-tab-view përdor aty PagerView-in native, që në iOS është TabView i SwiftUI.
// Ai ndalej mes dy skedave, i zhvendosur ~35 pt me bosh djathtas (Meti, 14 dhjetor), dhe s'rregullohej nga JS.
// Në iOS përdoret pager-i JavaScript i vetë tab-view (si në web): faqet vendosen saktë me translateX.
const resolveDefault = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    platform === "ios" &&
    /^\.\/Pager(\.js)?$/.test(moduleName) &&
    context.originModulePath.includes(`${path.sep}react-native-tab-view${path.sep}`)
  ) {
    const dir = path.dirname(context.originModulePath);
    for (const name of ["Pager.js", "Pager.tsx"]) {
      const filePath = path.join(dir, name);
      if (fs.existsSync(filePath)) return { type: "sourceFile", filePath };
    }
  }
  return (resolveDefault ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
