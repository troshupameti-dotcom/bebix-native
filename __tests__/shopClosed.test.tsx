/** Dyqani i mbyllur (Meti, 23 dhjetor): s'duket askund, as në vendet ku dërgojmë; faqja e tij s'e fajëson vendin. */
jest.mock("@/lib/shop/open", () => ({ SHOP_OPEN: false }));

import { fakeSupabase, renderScreen, setPathname, visibleText } from "./helpers/screen";
import type { ReactTestRenderer } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import Index from "@/app/index";
import RegionScreen from "@/app/(auth)/region";
import WelcomeScreen from "@/app/(auth)/welcome";
import MainLayout from "@/app/(main)/_layout";
import ShopLayout from "@/app/(main)/shop/_layout";
import MoreScreen from "@/app/(main)/more/index";
import LanguageScreen from "@/app/(main)/more/language";
import WhatsNewScreen from "@/app/(main)/more/whats-new";
import { translations } from "@/lib/i18n/translations";
import { __resetRegionForTests, isShopAvailable } from "@/lib/region/region";

const { sq } = translations;
const texts = async (el: React.ReactElement) => visibleText((await renderScreen(el)).root);
const tabs = (r: ReactTestRenderer) =>
  r.root
    .findAll((n) => typeof n.props.name === "string" && n.props.options !== undefined, { deep: false })
    .filter((n) => !n.props.options.hidden)
    .map((n) => n.props.name);

beforeEach(async () => {
  __resetRegionForTests("XK");
  await AsyncStorage.setItem("bebix_region_v1", "XK");
});
afterEach(() => __resetRegionForTests());

it("i mbyllur në çdo vend, edhe pa vend të zgjedhur", () => {
  for (const code of [null, "XK", "AL", "MK", "DE"]) {
    __resetRegionForTests(code);
    expect(isShopAvailable()).toBe(false);
  }
});

it("Kosovë: as te hyrja, as te skedat, as te Cilësimet, as te vendet dhe të rejat", async () => {
  const welcome = await texts(<WelcomeScreen />);
  expect(welcome).not.toContain(sq.welcome_guest_shop);
  expect(welcome).not.toContain(sq.welcome_title_3);
  expect(await texts(<RegionScreen />)).not.toContain(sq.region_with_shop);
  expect(await texts(<LanguageScreen />)).not.toContain(sq.region_settings_hint);
  expect(await texts(<WhatsNewScreen />)).not.toContain(sq.wn_shop_title);

  fakeSupabase().session = { user: { id: "u1" } };
  setPathname("/baby");
  expect(tabs(await renderScreen(<MainLayout />))).toEqual(["baby", "recipes", "community", "more"]);
  const more = await texts(<MoreScreen />);
  expect(more).not.toContain(sq.my_orders);
  expect(more).not.toContain(sq.saved_products);
});

it("lidhja e vjetër te Dyqani thotë që s'është hapur, jo që vendi është gabim", async () => {
  setPathname("/shop");
  const shop = await texts(<ShopLayout />);
  expect(shop).toContain(sq.shop_closed_title);
  expect(shop).not.toContain(sq.region_no_shop_title);
});

it("mysafiri i vjetër kalon te hyrja", async () => {
  await AsyncStorage.multiSet([["bebix_guest_mode", "true"], ["bebix_onboarding_seen", "true"]]);
  const r = await renderScreen(<Index />);
  expect(r.root.findAllByType(Redirect).map((n) => n.props.href)).toEqual(["/(auth)/login"]);
});
