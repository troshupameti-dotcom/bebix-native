import { log } from "@/lib/log";
import { cloneElement, type ReactElement, useEffect, useRef, useState } from "react";
import { router, usePathname } from "expo-router";
import { TopTabs } from "expo-router/js-top-tabs";
import { BackHandler, Platform, View } from "react-native";
import { TabBar, type TabBarNavProps, type TabGlyph } from "@/components/ui/TabBar";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { TranslationKey } from "@/lib/i18n/translations";
import { useOnboardingStatus } from "@/lib/hooks/useOnboardingStatus";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { listenForNotificationOpens, registerForPushNotificationsAsync, syncWeeklyRecapReminder } from "@/lib/notifications";
import { isNotificationEnabled } from "@/lib/notifications/catalog";
import { useAppState } from "@/lib/state/AppStateContext";
import { saveMyMemberProfile } from "@/lib/baby/household";
import { relationFromProfile } from "@/lib/baby/team";
import { useHouseholdRole } from "@/lib/hooks/useHouseholdRole";
import { routeForNotification } from "@/lib/notifications/routing";
import { useBabyRecordsSync } from "@/lib/hooks/useBabyRecordsSync";
import { currentPath, noteSwipeEnd, noteTabSwitch, sectionOf } from "@/lib/navigation/history";
import { hardwareBack } from "@/components/ui/BackButton";
import { useShopAvailable } from "@/lib/region/region";
import { useNoChild } from "@/lib/hooks/useNoChild";
import { useSleepReminders } from "@/lib/baby/sleepCheck";


import { useBabyNightMode } from "@/lib/baby/useBabyNightMode";
import { nightPalette } from "@/components/baby/NightClock";

// "Ushqim" (recetat, ushqimet e para, plani i javës) rri në mes, si skedat e tjera: pika më e arritshme me gisht.
// AI-ja doli nga shiriti dhe hapet nga butoni i bisedës te faqja kryesore.
const TABS: { name: string; icon: TabGlyph; labelKey: TranslationKey }[] = [
  { name: "baby", icon: "baby", labelKey: "nav_baby" },
  { name: "shop", icon: "shop", labelKey: "nav_shop" },
  { name: "recipes", icon: "bowl", labelKey: "nav_food" },
  { name: "community", icon: "community", labelKey: "nav_community" },
  { name: "more", icon: "settings", labelKey: "nav_more" },
];

// Rrëshqitja: pager-view 9 mban gati vetëm skedën ngjitur dhe rindërton tjetrën në mes të lëvizjes, gjë që
// në telefonat e dobët (Samsung A06, 12 dhjetor) ngec. Me të 5 skedat gati, rrëshqitja vetëm i lëviz.
// TabView s'e kalon këtë prop te PagerView, ndaj vendoset si vlerë e paracaktuar (PagerView është klasë).
// Vetëm në telefon: në web TabView s'përdor PagerView, dhe moduli i tij native atje rrëzon faqen.
// Gishti mbi faqe: asnjë kërcim i dhënë nga kodi (setPage) s'e prek pager-in derisa gishti lëshohet dhe faqja
// ndalet. Kur prindi rrëshqiste shpejt Bebi ↔ Dyqan, një setPage i vonuar nga rrëshqitja e mëparshme e kapte faqen
// në mes të lëvizjes dhe ajo ndalej "në kënd të gabuar" (Meti, 13 dhjetor). Ndizet/fiket nga swipeStart/swipeEnd;
// mbrojtja skadon vetë pas 1.5 sekondash, që një "swipeEnd" i humbur të mos i bllokojë prekjet e skedave.
let swipeUntil = 0;
if (Platform.OS !== "web") {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const PagerView = require("react-native-pager-view").default as { defaultProps?: { offscreenPageLimit?: number } };
  PagerView.defaultProps = { ...PagerView.defaultProps, offscreenPageLimit: TABS.length };
  try {
    // I njëjti modul që përdor PagerView (Metro lexon "react-native": "src/index" të paketës).
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const commands = require("react-native-pager-view/src/PagerViewNativeComponent").Commands as { setPage: (ref: unknown, page: number) => void };
    const setPage = commands.setPage;
    commands.setPage = (ref, page) => {
      if (Date.now() >= swipeUntil) setPage(ref, page);
    };
  } catch {
    // pa mbrojtje: pager-i punon si më parë
  }
  try {
    // Faqja ndalej mes dy skedave në iPhone, e zhvendosur ~35 pt me bosh djathtas (Meti, 14 dhjetor, foto te
    // Dyqani dhe Komuniteti): kur një rresht horizontal brenda faqes (kategoritë, markat, etiketat) e merr gishtin në
    // mes të rrëshqitjes, pager-i mbetet aty ku ishte dhe askush s'e çon te faqja. Pas çdo rrëshqitjeje (dhe 1.6 s pas
    // fillimit, nëse "idle" s'vjen) faqja vendoset saktë te skeda e zgjedhur, pa animacion; kur është në vend, s'ndryshon gjë.
    type Pager = {
      props: { initialPage?: number };
      isScrolling?: boolean;
      setPageWithoutAnimation: (page: number) => void;
      __page?: number;
      __snapTimer?: ReturnType<typeof setTimeout>;
    };
    type PagerEvent = { nativeEvent: { position?: number; pageScrollState?: string } };
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const PagerClass = require("react-native-pager-view").default as { prototype: { render: () => ReactElement<Record<string, unknown>> } };
    const render = PagerClass.prototype.render;
    const snap = (pager: Pager, delay: number) => {
      if (pager.__snapTimer) clearTimeout(pager.__snapTimer);
      pager.__snapTimer = setTimeout(() => {
        if (pager.isScrolling) return;
        pager.setPageWithoutAnimation(pager.__page ?? pager.props.initialPage ?? 0);
      }, delay);
    };
    PagerClass.prototype.render = function (this: Pager) {
      const el = render.call(this);
      const onSelected = el.props.onPageSelected as ((e: PagerEvent) => void) | undefined;
      const onState = el.props.onPageScrollStateChanged as ((e: PagerEvent) => void) | undefined;
      return cloneElement(el, {
        onPageSelected: (e: PagerEvent) => {
          if (typeof e.nativeEvent.position === "number") this.__page = e.nativeEvent.position;
          onSelected?.(e);
        },
        onPageScrollStateChanged: (e: PagerEvent) => {
          onState?.(e);
          const state = e.nativeEvent.pageScrollState;
          if (state === "idle") snap(this, 80);
          else if (state === "dragging") snap(this, 1600);
        },
      });
    };
  } catch {
    // pa rregullim: pager-i punon si më parë
  }
}

// Pa fëmijë s'ka faqe "Bebi" (Meti, 7 dhjetor): shiriti nis te Dyqani. Fëmija shtohet te Cilësimet → "Gjendja ime".
// Ku s'dërgojmë s'ka as "Dyqani" (Meti, 20 dhjetor): atëherë e para është "Ushqim".
/** Rrënjët e skedave ku "mbrapa", pa fëmijë, të çon te skeda e parë që shihet, jo te "Bebi". */
const TAB_ROOTS = new Set(["/", "/baby", "/shop", "/recipes", "/community", "/more"]);

// Tabet që s'kërkojnë profil — një guest mund t'i shohë pa login.
// Të gjitha tabet e tjera kërkojnë profil (varen nga të dhëna personale).
const GUEST_ALLOWED_TABS = new Set(["shop"]);



/**
 * Bottom tab bar for the app.
 *
 * Që kur u shtua "Vazhdo te Dyqani pa Login", ky layout s'e bllokon më
 * TËRË app-in kur s'ka session — vetëm redirekton në /login nëse
 * përdoruesi s'ka as session, as e ka zgjedhur guest mode (`canBrowse`).
 * Tabet private (home/baby/community/more) dhe butoni i AI-së gatuhen
 * individualisht më poshtë (`guardTabPress` / `handleAiPress`): një guest
 * shfleton lirshëm te Shop, por çdo tentativë tjetër e çon te
 * "require-account", i cili e kthen te funksioni origjinal pas login-it.
 */
export default function MainLayout() {
  const { t, lang } = useTranslation();
  const { loading, isAuthenticated, isGuest } = useOnboardingStatus();
  const theme = useThemeColors();

  const shop = useShopAvailable();
  // Mysafiri sheh vetëm Dyqanin.
  const canBrowse = isAuthenticated || (isGuest && shop);

  useEffect(() => {
    if (!loading && !canBrowse) {
      router.replace("/(auth)/login");
    }
  }, [loading, canBrowse]);

  const pathname = usePathname();
  const noChild = useNoChild() && isAuthenticated;
  // Modaliteti i natës zë faqen kryesore: edhe shiriti poshtë errësohet, që të mos ndriçojë dhomën.
  const night = useBabyNightMode();

  // Mysafiri në faqen kryesore të Dyqanit: "prapa" e çon te hyrja (ku mund të
  // hyjë ose të regjistrohet), jo te Bebi dhe as jashtë app-it.
  useEffect(() => {
    if (isAuthenticated || !isGuest || pathname !== "/shop") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      router.replace("/(auth)/login");
      return true;
    });
    return () => sub.remove();
  }, [isAuthenticated, isGuest, pathname]);

  // Butoni fizik "mbrapa" i Android-it ndjek historikun e vërtetë si BackButton-i
  // (p.sh. Më shumë -> Porositë e mia -> mbrapa = Më shumë, jo Dyqani).
  // Android-i thërret i pari "mbrapa"-n e regjistruar e fundit. Kontejneri i navigimit (expo-router) e
  // regjistron të vetin në efektin e tij, PAS fëmijëve: pa këtë, ai e hiqte ekranin nga stiva dhe kjo logjikë
  // s'thirrej kurrë. Prandaj regjistrohet një çast më vonë dhe rishtas pas çdo lëvizjeje, që të jetë e fundit.
  useEffect(() => {
    let sub: { remove: () => void } | undefined;
    // Pa fëmijë, "firstRoute" do të çonte te "Bebi" (që s'shfaqet): nga rrënja e skedave shkon te skeda e parë që
    // shihet (Dyqani, ose Ushqim ku s'ka Dyqan), dhe prej saj del nga app-i.
    const onBack = () => {
      if (noChild && pathname === (shop ? "/shop" : "/recipes")) {
        BackHandler.exitApp();
        return true;
      }
      if (noChild && TAB_ROOTS.has(pathname)) {
        router.navigate(shop ? "/(main)/shop" : "/(main)/recipes");
        return true;
      }
      return hardwareBack();
    };
    const id = setTimeout(() => {
      sub = BackHandler.addEventListener("hardwareBackPress", onBack);
    }, 0);
    return () => {
      clearTimeout(id);
      sub?.remove();
    };
  }, [pathname, noChild, shop]);

  // Historiku i baby-t sinkronizohet me Supabase (offline-first: AsyncStorage
  // mbetet burimi per UI-n, sync-u punon ne sfond).
  useBabyRecordsSync(isAuthenticated);

  // Push token merret vetem per perdorues te kycur (jo per guest-at) dhe
  // vetem nje here per session — ref-i e ndal perseritjen ne re-render.
  const pushRegistered = useRef(false);
  // Leja e njoftimeve vjen pas regjistrimit: atëherë planifikohet edhe përmbledhja e javës.
  const [pushReady, setPushReady] = useState(false);
  useEffect(() => {
    if (!isAuthenticated) {
      // Dalje nga llogaria: lejo regjistrimin perseri per perdoruesin e radhes.
      pushRegistered.current = false;
      return;
    }
    if (pushRegistered.current) return;
    pushRegistered.current = true;

    registerForPushNotificationsAsync()
      .then(() => setPushReady(true))
      .catch((e) => {
        log("Regjistrimi i push notifications deshtoi:", e);
      });
  }, [isAuthenticated]);

  // Përmbledhja e së hënës: planifikohet pas lejes së push-it, hiqet kur fiket ose del nga llogaria.
  const { state } = useAppState();
  const weeklyOn = isAuthenticated && isNotificationEnabled(state.notificationPrefs, "baby_weekly");
  const babyName = state.profile.babyName?.trim() || null;
  const weeklyTitle = babyName ? t("weekly_push_title", { name: babyName }) : t("weekly_push_title_plain");
  const weeklyBody = t("weekly_push_body");
  useEffect(() => {
    void syncWeeklyRecapReminder({ enabled: weeklyOn, title: weeklyTitle, body: weeklyBody });
  }, [weeklyOn, weeklyTitle, weeklyBody, pushReady]);

  // Gjumi i harruar: kujtesë sipas orarit të zakonshëm të bebit (lib/baby/sleepPattern.ts).
  useSleepReminders(isAuthenticated, pushReady);

  // Emri, lidhja dhe gjuha ime te familja: partneri sheh "Mami" te "Ekipi sot"
  // dhe njoftimet e tij për mua vijnë në gjuhën time.
  const role = useHouseholdRole();
  const parentName = state.profile.parentName ?? null;
  const relation = relationFromProfile(state.profile.relation, role);
  useEffect(() => {
    if (!isAuthenticated) return;
    void saveMyMemberProfile({ displayName: parentName, relation, lang }).catch(() => {});
  }, [isAuthenticated, parentName, relation, lang]);

  // Prekja e një njoftimi hap ekranin që i përket (postimi, porosia, ushqyerja...).
  useEffect(() => {
    if (!isAuthenticated) return;
    return listenForNotificationOpens((data) => {
      const route = routeForNotification(data);
      if (route) router.push(route as never);
    });
  }, [isAuthenticated]);

  if (loading || !canBrowse) return null;

  const isHidden = (name: string) => (name === "baby" && noChild) || (name === "shop" && !shop);

  const nightBar = night.active && role !== "viewer" && (pathname === "/baby" || pathname === "/");
  const nc = nightPalette(night.prefs.textColor);
  const colors = nightBar
    ? { background: nc.panel, border: nc.line, active: nc.text, inactive: nc.soft }
    : { background: theme.surface, border: theme.creamLine, active: theme.ink, inactive: theme.inkFaint };

  function guardTabPress(tabName: string, e: { preventDefault: () => void }) {
    if (isAuthenticated || GUEST_ALLOWED_TABS.has(tabName)) {
      // Ndërrimi i tab-it s'është "erdha nga": "mbrapa" te ekrani ku rihapet tab-i mbetet brenda tij.
      if (sectionOf(currentPath()) !== tabName) noteTabSwitch();
      return;
    }
    e.preventDefault();
    router.push({
      pathname: "/(auth)/require-account",
      params: { redirect: `/(main)/${tabName}` },
    });
  }


  return (
    <View style={{ flex: 1 }}>
      {/* Skedat rrëshqasin me gisht si te Instagrami (Meti, 7 dhjetor): TopTabs me shiritin tonë poshtë. Njoftimet
          dhe AI-ja janë te app/ (mbi skeda), që rrëshqitja të mos kalojë te to. Mysafiri s'rrëshqet: ai sheh vetëm
          Dyqanin, dhe skedat e tjera kalojnë nga mbrojtja e `tabPress`. */}
      <TopTabs
        // Tab-i i parë hapet nga app/index.tsx (Bebi ose Dyqani sipas llogarisë); "firstRoute" është Bebi, i pari në listë.
        // Mysafiri s'ka tab-e të tjera: "prapa" nga Dyqani s'duhet ta çojë te Bebi.
        backBehavior={isAuthenticated ? "firstRoute" : "none"}
        tabBarPosition="bottom"
        // Pa Keyboard.dismiss() në çdo kornizë të rrëshqitjes (punë e kotë për JavaScript-in; tastiera mbyllet vetë).
        keyboardDismissMode="none"
        screenOptions={{
          swipeEnabled: isAuthenticated,
          // Skeda e parë hapet menjëherë; të tjerat ngarkohen menjëherë pas saj (tab-view i shtyn me një setTimeout),
          // që kur kalon te to të jenë gati (Meti, 14 dhjetor: "kur kaloj në faqen tjetër vonon paraqitja e gjërave").
          lazy: false,
          sceneStyle: { backgroundColor: theme.cream },
        }}
        // Shiriti ynë: ikona e prekur mbushet nga qendra dhe kërcen pak (components/ui/TabBar.tsx).
        tabBar={(props) => <TabBar {...(props as unknown as TabBarNavProps)} items={TABS.filter((tab) => !isHidden(tab.name))} colors={colors} />}
      >
        {TABS.map((tab) => (
          <TopTabs.Screen
            key={tab.name}
            name={tab.name}
            // Pa fëmijë s'ka "Bebi", dhe ku s'dërgojmë s'ka "Dyqani": as te shiriti, as te rrëshqitja.
            options={{ title: t(tab.labelKey), hidden: isHidden(tab.name) }}
            listeners={{
              tabPress: (e) => guardTabPress(tab.name, e),
              // Rrëshqitja është ndërrim skede si prekja: ekrani që hapet s'ka "prej nga erdhi" të ri.
              swipeStart: () => {
                swipeUntil = Date.now() + 1500;
                noteTabSwitch();
              },
              swipeEnd: () => {
                swipeUntil = 0;
                noteSwipeEnd();
              },
            }}
          />
        ))}
      </TopTabs>
    </View>
  );
}