/**
 * Ngarkohet para çdo testi (package.json → jest.setupFiles).
 *
 * Reanimated 4.7.1 (Expo SDK 58) në jest përdor modulin e web-it (JSReanimated), por nisja për iOS/Android i
 * kërkon `setCSSEventHandler`, që aty hedh gabim, dhe çdo test që ngarkon Reanimated ndalej. Testet s'kanë
 * animacione CSS, ndaj thirrja bëhet pa efekt. Vlen vetëm kur testi e ngarkon vetë Reanimated-in.
 */
jest.mock("react-native-reanimated/src/ReanimatedModule/js-reanimated/JSReanimated", () => {
  const actual = jest.requireActual("react-native-reanimated/src/ReanimatedModule/js-reanimated/JSReanimated");
  return {
    ...actual,
    createJSReanimatedModule: () => Object.assign(actual.createJSReanimatedModule(), { setCSSEventHandler: () => {} }),
  };
});

// Rreshtat që rrëshqasin (ReanimatedSwipeable: plani i javës, historiku): me reanimated-in e testeve, v3 e
// gesture-handler kërkon `sharedValue.addListener`, që mock-u s'e ka. Në teste mjafton përmbajtja e rreshtit.
jest.mock("react-native-gesture-handler/ReanimatedSwipeable", () => {
  const { forwardRef } = require("react");
  const Swipeable = forwardRef(({ children }: { children: unknown }, _ref: unknown) => children);
  Swipeable.displayName = "Swipeable";
  return { __esModule: true, default: Swipeable };
});

// Testet e Dyqanit e provojnë të hapur; gjendja e mbyllur provohet te shopClosed.test.tsx.
jest.mock("@/lib/shop/open", () => ({ SHOP_OPEN: true }));

// Tingujt e gjumit (expo-audio): moduli native s'ekziston në jest. Luajtësi i rremë mban vetëm gjendjen.
jest.mock("expo-audio", () => ({
  createAudioPlayer: () => ({
    loop: false,
    volume: 1,
    isLoaded: true,
    playing: false,
    replace: jest.fn(),
    play: jest.fn(),
    pause: jest.fn(),
    seekTo: jest.fn(() => Promise.resolve()),
    remove: jest.fn(),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    setActiveForLockScreen: jest.fn(),
  }),
  setAudioModeAsync: jest.fn(() => Promise.resolve()),
}));
