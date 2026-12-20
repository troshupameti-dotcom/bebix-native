/**
 * Vendi dhe gjuha (Meti, 20 dhjetor): pyeten para hyrjes së parë, anglishtja është fillestare, dhe Dyqani del vetëm në
 * Kosovë, Shqipëri dhe Maqedoninë e Veriut.
 */
import { button, fakeSupabase, renderScreen, router, setPathname, visibleText } from "./helpers/screen";
import { act, type ReactTestRenderer } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import Index from "@/app/index";
import RegionScreen from "@/app/(auth)/region";
import WelcomeScreen from "@/app/(auth)/welcome";
import MainLayout from "@/app/(main)/_layout";
import ShopLayout from "@/app/(main)/shop/_layout";
import MoreScreen from "@/app/(main)/more/index";
import { translations } from "@/lib/i18n/translations";
import { __resetRegionForTests, getRegion, isShopAvailable, languageForRegion, loadRegion, regionsFor } from "@/lib/region/region";

const { sq, en } = translations;

beforeEach(() => {
  __resetRegionForTests();
  Object.values(router()).forEach((fn) => typeof fn?.mockClear === "function" && fn.mockClear());
});
afterEach(() => __resetRegionForTests());

const press = (r: ReactTestRenderer, label: string) =>
  act(async () => {
    button(r.root, label).props.onPress();
  });
const redirectsTo = (r: ReactTestRenderer) => r.root.findAllByType(Redirect).map((n) => n.props.href);
/** Skedat që sheh prindi (të fshehurat s'janë as te shiriti, as te rrëshqitja). */
const tabs = (r: ReactTestRenderer) =>
  r.root
    .findAll((n) => typeof n.props.name === "string" && n.props.options !== undefined, { deep: false })
    .filter((n) => !n.props.options.hidden)
    .map((n) => n.props.name);

it("Dyqani vetëm në tri vendet; shqip te Kosova dhe Shqipëria, kudo tjetër anglisht", () => {
  for (const code of ["XK", "AL", "MK"]) {
    __resetRegionForTests(code);
    expect(isShopAvailable()).toBe(true);
  }
  for (const code of ["DE", "RS", "US", "ZZ"]) {
    __resetRegionForTests(code);
    expect(isShopAvailable()).toBe(false);
  }
  expect(["XK", "AL", "MK", "DE", "ZZ"].map(languageForRegion)).toEqual(["sq", "sq", "en", "en", "en"]);
  expect(regionsFor("sq").slice(0, 3).map((r) => r.code)).toEqual(["XK", "AL", "MK"]);
});

it("instalim i ri: pyetet vendi; instalim i vjetër: Kosova, pa pyetje", async () => {
  expect(redirectsTo(await renderScreen(<Index />))).toEqual(["/(auth)/region"]);
  await AsyncStorage.setItem("bebix_onboarding_seen", "true");
  await loadRegion();
  expect(getRegion()).toBe("XK");
  expect(redirectsTo(await renderScreen(<Index />))).toEqual(["/(auth)/login"]);
});

it("mysafiri pa Dyqan te vendi i tij kalon te hyrja", async () => {
  await AsyncStorage.multiSet([["bebix_guest_mode", "true"], ["bebix_onboarding_seen", "true"], ["bebix_region_v1", "DE"]]);
  expect(redirectsTo(await renderScreen(<Index />))).toEqual(["/(auth)/login"]);
});

it("ekrani i vendit: Kosova propozon shqipen, Gjermania anglishten; ruhet dhe vazhdon", async () => {
  await AsyncStorage.setItem("bebix_language_v1", "en");
  const r = await renderScreen(<RegionScreen />);
  expect(visibleText(r.root)).toContain(en.region_title);
  await press(r, "Kosovo");
  expect(visibleText(r.root)).toContain(sq.region_title);
  await press(r, "Gjermani");
  expect(visibleText(r.root)).toContain(en.region_title);
  await press(r, en.create_profile_continue);
  expect(getRegion()).toBe("DE");
  expect(await AsyncStorage.getItem("bebix_region_v1")).toBe("DE");
  expect(router().replace).toHaveBeenCalledWith("/(auth)/welcome");
});

it("gjuha e zgjedhur me dorë s'ndërrohet nga vendi", async () => {
  await AsyncStorage.setItem("bebix_language_v1", "en");
  const r = await renderScreen(<RegionScreen />);
  await press(r, "Shqip");
  await press(r, "Gjermani");
  expect(visibleText(r.root)).toContain(sq.region_title);
});

it("pa Dyqan: as te hyrja, as te skedat, as te Cilësimet; faqja e tij shpjegon pse", async () => {
  __resetRegionForTests("DE");
  await AsyncStorage.setItem("bebix_region_v1", "DE");
  const welcome = visibleText((await renderScreen(<WelcomeScreen />)).root);
  expect(welcome).not.toContain(sq.welcome_guest_shop);
  expect(welcome).not.toContain(sq.welcome_title_3);

  fakeSupabase().session = { user: { id: "u1" } };
  setPathname("/baby");
  expect(tabs(await renderScreen(<MainLayout />))).toEqual(["baby", "recipes", "community", "more"]);

  const more = visibleText((await renderScreen(<MoreScreen />)).root);
  expect(more).not.toContain(sq.my_orders);
  expect(more).not.toContain(sq.saved_products);
  expect(more).toEqual(expect.arrayContaining([sq.region_settings_title, "Gjermani"]));

  setPathname("/shop");
  expect(visibleText((await renderScreen(<ShopLayout />)).root)).toContain(sq.region_no_shop_title);
});

it("me Dyqan (Maqedonia e Veriut): të pesë skedat", async () => {
  await AsyncStorage.setItem("bebix_region_v1", "MK");
  fakeSupabase().session = { user: { id: "u1" } };
  setPathname("/baby");
  expect(tabs(await renderScreen(<MainLayout />))).toEqual(["baby", "shop", "recipes", "community", "more"]);
});
