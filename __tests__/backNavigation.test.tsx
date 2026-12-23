/**
 * Butoni "mbrapa" me router-in e VËRTETË (expo-router + react-navigation): Tabs me backBehavior "firstRoute"
 * si te app/(main)/_layout.tsx, stivat e vërteta të çdo pjese, dhe ekranet sipas skedarëve të vërtetë te
 * app/(main) (çdo ekran i ri hyn vetë në test). Butoni mbrapa (goBackOr), butoni fizik i Android-it
 * (hardwareBack) dhe rrëshqitja e iPhone-it provohen për çdo ekran të brendshëm të çdo tab-i.
 *
 * Gabimi i 14 tetorit: Më shumë → Modaliteti i natës → tab-i Home → tab-i Më shumë (rihapet te nata) →
 * "mbrapa" të çonte te Home.
 */
import "expo-router/build/testing-library/mocks";
import { useEffect, type ComponentType } from "react";
import { Text } from "react-native";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { Stack, Tabs, router, useNavigationContainerRef, usePathname } from "expo-router";
import { ExpoRoot } from "expo-router/build/ExpoRoot";
import { getMockContext } from "expo-router/build/testing-library/mock-config";
import { navigationRef } from "expo-router/build/global-state/navigationRef";
import { getRouteInfoFromState } from "expo-router/build/global-state/getRouteInfoFromState";
import { goBackOr, hardwareBack, openFromHere, openHere, registerNavigation } from "@/components/ui/BackButton";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { noteSwipeEnd, noteTabSwitch, recordPath, resetHistory, sectionOf, currentPath } from "@/lib/navigation/history";

/* eslint-disable @typescript-eslint/no-require-imports -- fabrikat e jest.mock dhe layout-et e vërteta ngarkohen me require() */
const fs = require("fs") as { readdirSync(dir: string, opts: { recursive: true }): string[] };
const path = require("path") as { join(...p: string[]): string; sep: string };
declare const __dirname: string;

jest.mock("@/components/ui/Icon", () => ({ Icon: () => null }));
jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const TABS = ["baby", "shop", "recipes", "community", "more"];
const MAIN = path.join(__dirname, "..", "app", "(main)");

// Ekranet e vërteta: "(main)/more/night-mode", "(main)/shop/[id]"...
const screenFiles = fs.readdirSync(MAIN, { recursive: true })
  .map((f) => f.split(path.sep).join("/"))
  .filter((f) => f.endsWith(".tsx") && !f.endsWith("_layout.tsx"))
  .map((f) => f.replace(/\.tsx$/, ""));

/** Si ThemedStack te app/_layout.tsx: shënon rrugët dhe i jep kthimit gjendjen e navigimit. */
function Root() {
  const p = usePathname();
  const nav = useNavigationContainerRef();
  useEffect(() => { recordPath(p); }, [p]);
  useEffect(() => { registerNavigation(nav); }, [nav]);
  return <LanguageProvider><Stack screenOptions={{ headerShown: false }} /></LanguageProvider>;
}
/** Si app/(main)/_layout.tsx për përdoruesin e kyçur; prekja e tab-it shënohet si te guardTabPress. */
function Main() {
  return (
    <Tabs backBehavior="firstRoute" screenOptions={{ headerShown: false }}>
      {TABS.map((n) => <Tabs.Screen key={n} name={n} />)}
    </Tabs>
  );
}
const stub = (name: string): ComponentType => function Screen() { return <Text>{name}</Text>; };

// Layout-et e pjesëve si module të plota: me `unstable_settings` (stiva nis nga faqja kryesore), si në app.
const context: Record<string, unknown> = { _layout: Root, "(main)/_layout": Main };
for (const s of ["baby", "shop", "recipes", "community", "more"]) context[`(main)/${s}/_layout`] = require(`@/app/(main)/${s}/_layout`);
for (const f of screenFiles) context[`(main)/${f}`] = stub(f);
// Lidhjet e widget-it (bebix://log/feeding, …): ekranet e vërteta, që ridrejtojnë te ekrani përkatës.
// Njoftimet dhe biseda me AI janë te stiva kryesore (jo skeda), që rrëshqitja mes skedave t'i kalojë.
context["notifications"] = stub("notifications");
context["ai-chat"] = stub("ai-chat");
context["log/feeding"] = require("@/app/log/feeding");
context["log/diaper"] = require("@/app/log/diaper");
context["sleep/index"] = require("@/app/sleep/index");
const ctx = getMockContext(context as Record<string, ComponentType>);

/** Rruga e ekranit: "more/night-mode" → "/more/night-mode", "shop/[id]" → "/shop/1", "baby/index" → "/baby". */
const routeOf = (f: string) => "/" + f.replace(/\/index$/, "").replace(/\[[^\]]+\]/g, "1");
const sectionRoot = (s: string) => `/${s}`;
const inner = screenFiles.filter((f) => f.includes("/") && !f.endsWith("/index")).map(routeOf);

const where = () => getRouteInfoFromState(navigationRef.getRootState() as Parameters<typeof getRouteInfoFromState>[0]).pathname;
const step = (fn: () => void) => act(() => { fn(); jest.runOnlyPendingTimers(); });
/** Prekja e tab-it: si te layout-i (shënimi), pastaj navigimi që ruan ekranin ku kishte mbetur tab-i. */
const tapTab = (name: string) => step(() => {
  if (sectionOf(currentPath()) !== name) noteTabSwitch();
  (navigationRef.current as unknown as { navigate: (n: string) => void }).navigate(name);
});
const push = (p: string) => step(() => router.push(p as never));
const back = () => step(() => goBackOr("/"));
/** Android: hardwareBack(); kur kthen false, sistemi bën pop vetë. */
const androidBack = () => step(() => { if (!hardwareBack()) navigationRef.current?.goBack(); });
/** iPhone: rrëshqitja mbrapa, pa asnjë shënim nga app-i. */
const swipeBack = () => step(() => navigationRef.current?.goBack());

let root: ReactTestRenderer | null = null;
function open(start = "/baby") {
  jest.useFakeTimers();
  process.env.EXPO_ROUTER_IMPORT_MODE = "sync";
  resetHistory();
  act(() => { root = create(<ExpoRoot context={ctx} location={start} />); });
  jest.runOnlyPendingTimers();
}
afterEach(() => { act(() => root?.unmount()); root = null; jest.useRealTimers(); });

const BACKS = { "butoni mbrapa": back, "butoni i Android-it": androidBack, "rrëshqitja e iPhone-it": swipeBack } as const;

it("u gjetën ekranet e app-it", () => {
  expect(inner.length).toBeGreaterThan(30);
  expect(inner).toContain("/more/night-mode");
});

describe.each(Object.entries(BACKS))("%s", (_name, goBack) => {
  const tabInner = inner.filter((p) => TABS.includes(sectionOf(p) ?? ""));

  it.each(tabInner)("%s: hapur nga rrënja e tab-it → mbrapa te rrënja", (page) => {
    open();
    const s = sectionOf(page)!;
    tapTab(s);
    push(page);
    expect(where()).toBe(page);
    goBack();
    expect(where()).toBe(sectionRoot(s));
  });

  it.each(tabInner)("%s: pas ndërrimit të tab-it dhe kthimit → mbrapa mbetet brenda tab-it", (page) => {
    open();
    const s = sectionOf(page)!;
    tapTab(s);
    push(page);
    tapTab(s === "shop" ? "community" : "shop");
    tapTab(s);
    expect(where()).toBe(page);
    goBack();
    expect(where()).toBe(sectionRoot(s));
  });
});

describe("hyrja nga një pjesë tjetër", () => {
  it.each([["butoni mbrapa", back], ["butoni i Android-it", androidBack]] as const)(
    "%s: Më shumë → Porositë e mia → mbrapa = Më shumë, edhe pas ndërrimit të tab-it",
    (_n, goBack) => {
      open();
      tapTab("more");
      push("/shop/orders");
      goBack();
      expect(where()).toBe("/more");

      push("/shop/orders");
      tapTab("baby");
      tapTab("shop");
      expect(where()).toBe("/shop/orders");
      goBack();
      expect(where()).toBe("/more");
    }
  );

  it("njoftimet → vaksinat → mbrapa = njoftimet → mbrapa = Home (pa rreth)", () => {
    open();
    // Zilja te Bebi: njoftimet hapen mbi skedat, te stiva kryesore.
    step(() => router.push("/notifications" as never));
    expect(where()).toBe("/notifications");
    push("/baby/vaccinations");
    back();
    expect(where()).toBe("/notifications");
    back();
    expect(where()).toBe("/baby");
  });

  it("Home → Cilësimet e bebit → mbrapa = Home", () => {
    open();
    push("/baby/settings");
    androidBack();
    expect(where()).toBe("/baby");
  });
});

describe("disa hapa brenda së njëjtës pjesë", () => {
  it.each(Object.entries(BACKS))("%s: Më shumë → Pamja → Modaliteti i natës → mbrapa → Pamja → mbrapa → Më shumë", (_n, goBack) => {
    open();
    tapTab("more");
    push("/more/appearance");
    push("/more/night-mode");
    goBack();
    expect(where()).toBe("/more/appearance");
    goBack();
    expect(where()).toBe("/more");
  });

  it("Më shumë → Porositë → produkti → mbrapa (iPhone) → Porositë → mbrapa = Më shumë", () => {
    open();
    tapTab("more");
    push("/shop/orders");
    push("/shop/1");
    swipeBack();
    expect(where()).toBe("/shop/orders");
    back();
    expect(where()).toBe("/more");
  });
});

/** Si te Cilësimet: faqja e një pjese tjetër hapet me faqen kryesore të saj poshtë (withAnchor). */
const pushAnchored = (p: string) => step(() => router.push(p as never, { withAnchor: true }));

describe("Cilësimet → Porositë → mbrapa → Produktet e ruajtura → mbrapa (gabimi i 15 tetorit)", () => {
  it.each([["butoni mbrapa", back], ["butoni i Android-it", androidBack]] as const)("%s: kthehet te Cilësimet, jo te Porositë", (_n, goBack) => {
    open();
    tapTab("more");
    pushAnchored("/shop/orders");
    goBack();
    expect(where()).toBe("/more");
    pushAnchored("/shop/wishlist");
    goBack();
    expect(where()).toBe("/more");
    // Faqet e hapura nga Cilësimet s'mbeten në stivën e Dyqanit: tab-i Dyqani hapet te fillimi i tij.
    tapTab("shop");
    expect(where()).toBe("/shop");
  });
});

/** iPhone, si native-stack te onDismissed: POP me `source` = ekrani dhe `target` = stiva e tij. */
const nativeSwipe = () => {
  type S = { key: string; index?: number; routes: { key: string; state?: S }[] };
  let s = navigationRef.getRootState() as unknown as S;
  let stack = s;
  for (;;) {
    stack = s;
    const next = s.routes[s.index ?? s.routes.length - 1]?.state;
    if (!next) break;
    s = next;
  }
  const source = stack.routes[stack.index ?? stack.routes.length - 1].key;
  act(() => { navigationRef.current?.dispatch({ type: "POP", payload: { count: 1 }, source, target: stack.key } as never); });
  step(() => {});
};
const openSetting = (p: string) => step(() => openFromHere(p as never));

describe("Cilësimet → faqja e një pjese tjetër → mbrapa = Cilësimet (23 dhjetor)", () => {
  const pages = ["/baby/stories", "/baby/names", "/baby/doctor-visit", "/shop/orders", "/shop/wishlist", "/community/saved"];
  const ways = { ...BACKS, "rrëshqitja e iPhone-it": nativeSwipe };
  describe.each(Object.entries(ways))("%s", (_n, goBack) => {
    it.each(pages)("%s, dy herë radhazi", (page) => {
      open();
      tapTab("more");
      for (let i = 0; i < 2; i++) {
        openSetting(page);
        expect(where()).toBe(page);
        goBack();
        expect(where()).toBe("/more");
      }
      // S'mbetet e hapur te skeda e vet.
      const s = sectionOf(page)!;
      tapTab(s);
      expect(where()).toBe(sectionRoot(s));
    });

    it("edhe menjëherë pas një rrëshqitjeje që s'ndërroi skedë", () => {
      open();
      tapTab("more");
      noteTabSwitch();
      openSetting("/baby/stories");
      goBack();
      expect(where()).toBe("/more");
    });

    it("edhe kur faqja ishte e hapur te skeda e vet para se të vije te Cilësimet", () => {
      open();
      push("/baby/stories");
      tapTab("more");
      openSetting("/baby/stories");
      goBack();
      expect(where()).toBe("/more");
    });
  });

  it("rrëshqitja brenda së njëjtës pjesë mbetet aty", () => {
    open();
    push("/baby/stories");
    nativeSwipe();
    expect(where()).toBe("/baby");
  });

  it("Cilësimet → Porositë → produkti → rrëshqitje = Porositë → rrëshqitje = Cilësimet", () => {
    open();
    tapTab("more");
    openSetting("/shop/orders");
    push("/shop/1");
    nativeSwipe();
    expect(where()).toBe("/shop/orders");
    nativeSwipe();
    expect(where()).toBe("/more");
  });

  it("një rrëshqitje skedash që s'ndërroi gjë harrohet shpejt", () => {
    open();
    tapTab("more");
    noteTabSwitch();
    noteSwipeEnd();
    act(() => { jest.setSystemTime(Date.now() + 300); });
    push("/shop/orders");
    back();
    expect(where()).toBe("/more");
  });
});

describe("Cilësimet si te iPhone-i: faqja hapet mbi Cilësimet, pa ndërruar skedë (23 dhjetor)", () => {
  type S = { index?: number; routes: { name: string; state?: S }[] };
  const find = (s: S | undefined, name: string): S | undefined => {
    for (const r of s?.routes ?? []) {
      if (r.name === name) return r.state;
      const deep = find(r.state, name);
      if (deep) return deep;
    }
    return undefined;
  };
  const state = () => navigationRef.getRootState() as unknown as S;
  /** Skeda e zgjedhur poshtë. */
  const tab = () => { const s = find(state(), "(main)")!; return s.routes[s.index ?? 0].name; };
  const settingsStack = () => (find(state(), "more")?.routes ?? []).map((r) => r.name);
  const here = (p: string) => step(() => openHere(p));
  const ways = { ...BACKS, "rrëshqitja e iPhone-it": nativeSwipe };

  describe.each(Object.entries(ways))("%s", (_n, goBack) => {
    it.each(["orders", "wishlist", "doctor-visit", "names", "saved", "stories"])("%s: hyrja dhe kthimi mbeten te Cilësimet", (page) => {
      open();
      tapTab("more");
      push(`/more/${page}`);
      expect(tab()).toBe("more");
      goBack();
      expect(where()).toBe("/more");
      expect(settingsStack()).toEqual(["index"]);
    });

    it.each([
      ["/more/wishlist", "/shop/7", "/more/product/7"],
      ["/more/saved", "/community/post/7", "/more/post/7"],
      ["/more/stories", "/baby/stories/varka", "/more/stories/varka"],
      ["/more/stories", "/baby/stories/read/varka?from=2", "/more/stories/read/varka"],
      ["/more/whats-new", "/(main)/baby/names", "/more/names"],
    ])("%s → %s hapet si %s dhe kthehet hap pas hapi", (from, link, page) => {
      open();
      tapTab("more");
      push(from);
      here(link);
      expect(where()).toBe(page);
      expect(tab()).toBe("more");
      goBack();
      expect(where()).toBe(from);
      goBack();
      expect(where()).toBe("/more");
    });

    it("produkti → shporta (skedë tjetër) → mbrapa = i njëjti produkt, pa e hapur dy herë", () => {
      open();
      tapTab("more");
      push("/more/wishlist");
      here("/shop/7");
      const before = settingsStack();
      here("/shop/cart");
      expect(where()).toBe("/shop/cart");
      goBack();
      expect(where()).toBe("/more/product/7");
      expect(settingsStack()).toEqual(before);
      goBack();
      expect(where()).toBe("/more/wishlist");
    });
  });

  it("jashtë Cilësimeve të njëjtat lidhje mbeten te pjesa e tyre", () => {
    open();
    tapTab("shop");
    here("/shop/7");
    expect(where()).toBe("/shop/7");
    tapTab("baby");
    here("/baby/stories/varka");
    expect(where()).toBe("/baby/stories/varka");
  });
});

describe("hapur nga widget-i (bebix://…): “mbrapa” të çon te kreu, s'mbetet në vend (16 tetor)", () => {
  it.each([
    ["/log/feeding", "/baby/feeding"],
    ["/log/diaper", "/baby/diaper"],
    ["/sleep", "/baby/sleep"],
  ])("%s → %s → mbrapa (butoni dhe Android-i) = kreu", (link, screen) => {
    for (const goBack of [back, androidBack]) {
      open(link);
      step(() => {});
      expect(where()).toBe(screen);
      goBack();
      expect(where()).toBe("/baby");
      act(() => root?.unmount());
      root = null;
    }
  });
});
