import { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, ScrollView, Image, Alert, TextInput, type ScrollViewInstance } from "react-native";
import { Pressable } from "@/components/ui/Pressable";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useScrollToTop } from "expo-router";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Baby, Bell, BookOpen, Bookmark, CalendarDays, Sprout, ChevronRight, CloudMoon, Contrast, FileText, Gift, Heart, Info, Languages, LifeBuoy, LogOut, Package, RotateCcw, Search, ShieldCheck, Smile, Sparkles, Stethoscope, Trash, UserRound, Users, X, type LucideIcon,
} from "lucide-react-native";
import { useAppState } from "@/lib/state/AppStateContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { shadows } from "@/lib/shadows";
import { haptics } from "@/lib/haptics";
import { supabase } from "@/lib/supabase/client";
import { useAuthUser } from "@/lib/hooks/useAuthUser";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { unregisterPushToken } from "@/lib/notifications";
import { GIFTS_ENABLED } from "@/lib/gifts/enabled";
import { openNightModeFrom, setNightOverride } from "@/lib/baby/nightMode";
import { useBabyNightMode } from "@/lib/baby/useBabyNightMode";
import { computeAgeText } from "@/lib/dateUtils";
import { WHATS_NEW_KEY, WHATS_NEW_VERSION } from "@/lib/whatsNew";
import { searchSettings } from "@/lib/settings/search";
import { IconTile, TILE_COLORS } from "@/components/settings/IconTile";
import { useIsAdmin } from "@/lib/admin/access";
import { ThemedSwitch } from "@/components/ui/ThemedSwitch";
import { setScreenshotMode, useScreenshotMode } from "@/lib/demo/screenshotMode";
import { regionName, useRegion, useShopAvailable } from "@/lib/region/region";
import { useActiveChild } from "@/lib/age/useActiveChild";
import { useHouseholdRole } from "@/lib/hooks/useHouseholdRole";
import { useBirthConfirm } from "@/lib/baby/birthConfirm";
import { useNoChild } from "@/lib/hooks/useNoChild";

type Row = {
  key: string;
  /** Ikona (Lucide) dhe ngjyra e pllakës së saj, si te Cilësimet e iPhone-it. */
  icon: LucideIcon;
  color: string;
  label: string;
  onPress: () => void;
  badge?: string;
  /** Fjalë të afërta për kërkimin (s'shfaqen), shqip dhe anglisht. */
  keywords?: string;
  /** Veprim që s'kthehet mbrapa (fshirja): me ngjyrën e paralajmërimit. */
  destructive?: boolean;
  /** Pika e vogël "e re" (p.sh. "Çfarë ka të re" ende pa u parë). */
  fresh?: boolean;
};

type Section = { key: string; title: string; rows: Row[] };

const C = TILE_COLORS;

/** Një rresht: ikona me ngjyrë, emri, vlera aktuale dhe shigjeta. Zonë prekjeje ≥ 48pt (minimumi i Android-it). */
function SettingsRow({ row, last, subtitle }: { row: Row; last: boolean; subtitle?: string }) {
  const theme = useThemeColors();
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        row.onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={[row.label, row.badge, subtitle].filter(Boolean).join(", ")}
      style={({ pressed }) => ({ minHeight: 48, backgroundColor: pressed ? theme.creamSoft : "transparent" })}
      className="flex-row items-center pl-4"
    >
      <View className="mr-3.5">
        <IconTile icon={row.icon} color={row.color} />
      </View>
      <View className={`flex-1 flex-row items-center self-stretch pr-3 ${last ? "" : "border-b border-cream-line"}`} style={{ minHeight: 48 }}>
        <View className="flex-1 py-1.5">
          <Text className="font-bodyMedium text-[15.5px] text-ink" style={row.destructive ? { color: C.red } : undefined}>
            {row.label}
          </Text>
          {subtitle ? <Text className="mt-0.5 font-body text-xs text-ink-faint">{subtitle}</Text> : null}
        </View>
        {row.fresh ? <View className="mr-2 h-2 w-2 rounded-full" style={{ backgroundColor: C.red }} /> : null}
        {row.badge ? <Text className="mr-1 font-body text-[14px] text-ink-faint">{row.badge}</Text> : null}
        {row.destructive ? null : <ChevronRight size={18} color={theme.inkFaint} strokeWidth={2} />}
      </View>
    </Pressable>
  );
}

function SectionCard({ section }: { section: Section }) {
  return (
    <View className="mb-5">
      <Text accessibilityRole="header" className="mb-1.5 px-6 font-bodyMedium text-[12.5px] uppercase text-ink-faint">
        {section.title}
      </Text>
      <View className="mx-4 overflow-hidden rounded-2xl bg-surface" style={shadows.soft}>
        {section.rows.map((r, i) => (
          <SettingsRow key={r.key} row={r} last={i === section.rows.length - 1} />
        ))}
      </View>
    </View>
  );
}

/**
 * Pllaka e qendrës së kontrollit (si te iPhone): katror; rrethi me ikonën merr ngjyrë kur është ndezur; poshtë
 * emri dhe gjendja. Ndërron pa hapur faqe.
 */
function ControlTile({
  icon: Glyph,
  text,
  label,
  value,
  on,
  color,
  role,
  onPress,
}: {
  icon?: LucideIcon;
  text?: string;
  label: string;
  value: string;
  on: boolean;
  color: string;
  role: "switch" | "button";
  onPress: () => void;
}) {
  const theme = useThemeColors();
  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      accessibilityRole={role}
      accessibilityState={role === "switch" ? { checked: on } : undefined}
      accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => [shadows.soft, { flex: 1, flexBasis: 0, minWidth: 0, minHeight: 96, transform: [{ scale: pressed ? 0.96 : 1 }] }]}
      className="justify-between rounded-[20px] bg-surface px-3 py-2.5"
    >
      <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: on ? color : theme.creamSoft }}>
        {Glyph ? (
          <Glyph size={18} color={on ? "#FFFFFF" : theme.ink} strokeWidth={2.2} />
        ) : (
          <Text style={{ color: on ? "#FFFFFF" : theme.ink, fontSize: 14, fontFamily: "Inter_700Bold" }}>{text}</Text>
        )}
      </View>
      <View>
        <Text numberOfLines={1} className="font-bodySemibold text-[13.5px] text-ink">
          {label}
        </Text>
        <Text numberOfLines={1} className="mt-0.5 font-body text-xs text-ink-faint">
          {value}
        </Text>
      </View>
    </Pressable>
  );
}

/**
 * Cilësimet, si te iPhone: titulli dhe kërkimi lart, profili, qendra e kontrollit (tema, modaliteti i natës,
 * gjuha) dhe rubrikat me ikona me ngjyrë. Llogaria (dalja, fshirja) rri e ndarë në fund, që të gjendet lehtë por
 * të mos preket gabimisht. Kërkimi gjen edhe pa "ë/ç" dhe me fjalë të afërta.
 */
export default function MoreScreen() {
  const router = useRouter();
  // Shtypja e tab-it kur je tashmë në të të çon në krye të faqes (si te Instagrami).
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef);
  const theme = useThemeColors();
  const { state, setDarkMode } = useAppState();
  const night = useBabyNightMode();
  const screenshotMode = useScreenshotMode();
  const { profile } = state;
  const { t, language, setLanguage } = useLanguage();
  const { email, provider } = useAuthUser();
  const region = useRegion();
  const shop = useShopAvailable();
  const [query, setQuery] = useState("");
  const [whatsNewSeen, setWhatsNewSeen] = useState(true);
  // Paneli i adminit shfaqet vetëm për llogaritë te tabela `admins`.
  const isAdmin = useIsAdmin() === true;
  // "Mëso": data e pritur dhe "Bebja lindi", për prindin me llogari, para lindjes.
  const { child } = useActiveChild();
  const householdRole = useHouseholdRole();
  const canEditDates = !!provider && householdRole !== "viewer" && !child.birthDate;
  const hasDue = !!child.dueDate;
  // "Kthehu te shtatzënia" edhe pasi u shtyp "Po, lindi" (karta e kreut s'del më): vetëm kur fëmija kishte datë të
  // pritur dhe lindja është e re (60 ditë), që të mos rrijë përgjithmonë te prindërit e vërtetë.
  const { undo: undoBirth } = useBirthConfirm();
  const [openedAt] = useState(() => Date.now());
  const bornAt = child.birthDate ? new Date(child.birthDate).getTime() : NaN;
  const canUndoBirth = !!provider && householdRole !== "viewer" && hasDue && Number.isFinite(bornAt) && openedAt - bornAt < 60 * 86_400_000;
  // "Gjendja ime" (Meti, 7 dhjetor): pres bebe / kam bebe / s'kam fëmijë, kurdo. Pa fëmijë fshihen rreshtat e bebit
  // (përrallat, fëmijët, datat, lista e dhuratave), por Cilësimet mbeten.
  const noChild = useNoChild();
  const canSetStatus = !!provider && householdRole !== "viewer";
  const statusBadge = noChild ? t("status_none") : !child.birthDate && hasDue ? t("status_expecting") : t("status_baby");

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(WHATS_NEW_KEY)
      .then((seen) => alive && setWhatsNewSeen(seen === WHATS_NEW_VERSION))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const babyName = profile.nickname || profile.babyName;
  const babyAge = profile.babyDob ? computeAgeText(profile.babyDob, language) : "";

  function logout() {
    Alert.alert(t("logout_confirm_title"), t("logout_confirm_body"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("logout_action"),
        style: "destructive",
        onPress: async () => {
          // Telefoni s'duhet të marrë më njoftimet e kësaj llogarie.
          await unregisterPushToken();
          await supabase.auth.signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  }

  const sections: Section[] = useMemo(
    () => [
      {
        key: "saved",
        title: t("section_saved"),
        rows: [
          ...(shop ? [{ key: "orders", icon: Package, color: C.orange, label: t("my_orders"), keywords: "porosi blerje dyqan orders shop", onPress: () => router.push("/shop/orders", { withAnchor: true }) }] : []),
          ...(shop ? [{ key: "wishlist", icon: Heart, color: C.pink, label: t("saved_products"), keywords: "produkte pelqyera wishlist", onPress: () => router.push("/shop/wishlist", { withAnchor: true }) }] : []),
          ...(GIFTS_ENABLED && shop && !noChild
            ? [{ key: "gifts", icon: Gift, color: C.purple, label: t("gift_title"), keywords: "dhurata lista gifts registry", onPress: () => router.push("/more/gifts") }]
            : []),
          { key: "visit", icon: Stethoscope, color: C.green, label: t("visit_title"), keywords: "vizita mjeku pediatri pyetje doctor visit appointment questions", onPress: () => router.push("/baby/doctor-visit", { withAnchor: true }) },
          { key: "names", icon: Smile, color: C.pink, label: t("names_title"), keywords: "emra emri bebe kuptimi baby names meaning", onPress: () => router.push("/baby/names", { withAnchor: true }) },
          { key: "posts", icon: Bookmark, color: C.teal, label: t("saved_posts"), keywords: "postime komuniteti posts", onPress: () => router.push("/community/saved", { withAnchor: true }) },
          ...(noChild
            ? []
            : [{ key: "stories", icon: BookOpen, color: C.green, label: t("stories_title"), keywords: "perralla histori lexim gjume te preferuarat stories tales bedtime reading", onPress: () => router.push("/baby/stories", { withAnchor: true }) }]),
        ],
      },
      {
        key: "prefs",
        title: t("section_prefs"),
        rows: [
          ...(canSetStatus
            ? [{ key: "status", icon: Sprout, color: C.purple, label: t("status_title"), keywords: "gjendja shtatzene pres bebe kam bebe femije s'kam status pregnant expecting baby no children", badge: statusBadge, onPress: () => router.push("/more/status") }]
            : []),
          { key: "notifications", icon: Bell, color: C.red, label: t("notifications"), keywords: "njoftime kujtesa ore te qeta push reminders quiet", onPress: () => router.push("/more/notifications") },
          {
            key: "appearance",
            icon: Contrast,
            color: C.blue,
            label: t("appearance"),
            keywords: "tema erret celet dark light theme",
            badge: state.darkMode ? t("appearance_dark") : t("appearance_light"),
            onPress: () => router.push("/more/appearance"),
          },
          // Modaliteti i natës vetëm kur ka bebe të lindur (jo gjatë shtatzënisë apo pa fëmijë).
          ...(night.relevant
            ? [
                {
                  key: "night",
                  icon: CloudMoon,
                  color: C.indigo,
                  label: t("night_title"),
                  keywords: "nate hene kuqe drite gjume ndricimi ngjyra shkrimi argjend blu roze night red light text colour color",
                  badge: night.prefs.auto ? t("night_on") : t("night_off"),
                  onPress: () => router.push("/more/night-mode"),
                },
              ]
            : []),
          {
            key: "language",
            icon: Languages,
            color: C.gray,
            label: t("region_settings_title"),
            keywords: "gjuha shqip anglisht language english albanian vendi shteti regjioni rajoni kosove shqiperi maqedoni country region",
            badge: regionName(region, language) || (language === "sq" ? t("language_sq") : t("language_en")),
            onPress: () => router.push("/more/language"),
          },
          ...(noChild
            ? []
            : [{ key: "children", icon: Baby, color: C.pink, label: t("children_title"), keywords: "femijet femije shto premium children kids add", onPress: () => router.push("/more/children") }]),
          ...(canEditDates && !noChild
            ? [{ key: "dueDate", icon: CalendarDays, color: C.purple, label: t("more_learn_due"), keywords: "data e pritur shtatzeni java meso due date pregnancy week", onPress: () => router.push("/more/due-date") }]
            : []),
          ...(canEditDates && hasDue
            ? [{ key: "babyBorn", icon: Heart, color: C.pink, label: t("more_learn_born"), keywords: "lindi lindja datelindja bebja born birth", onPress: () => router.push("/more/baby-born") }]
            : []),
          ...(canUndoBirth
            ? [
                {
                  key: "backToPregnancy",
                  icon: RotateCcw,
                  color: C.purple,
                  label: t("birth_confirm_undo"),
                  keywords: "kthehu shtatzeni lindi gabim prove provoje back pregnancy undo birth",
                  onPress: () =>
                    Alert.alert(t("birth_confirm_undo"), t("more_back_to_pregnancy_body"), [
                      { text: t("cancel"), style: "cancel" },
                      {
                        text: t("birth_confirm_undo"),
                        onPress: () => {
                          void undoBirth().then(() => router.navigate("/(main)/baby"));
                        },
                      },
                    ]),
                },
              ]
            : []),
          // Familja mbetet edhe pa fëmijë: gjyshja hyn me kodin e prindit dhe sheh bebin e tyre.
          { key: "family", icon: Users, color: C.green, label: t("family_title"), keywords: "partneri gjyshrit ftese anetare family invite", onPress: () => router.push("/more/family") },
        ],
      },
      {
        key: "help",
        title: t("section_help"),
        rows: [
          { key: "whatsnew", icon: Sparkles, color: C.orange, label: t("wn_title"), keywords: "te reja perditesim whats new", fresh: !whatsNewSeen, onPress: () => router.push("/more/whats-new") },
          { key: "help", icon: LifeBuoy, color: C.blue, label: t("help_center"), keywords: "ndihme pyetje kontakt email help support", onPress: () => router.push("/more/help") },
          { key: "about", icon: Info, color: C.gray, label: t("about_bebix"), keywords: "rreth versioni about", onPress: () => router.push("/more/about") },
          { key: "legal", icon: FileText, color: C.gray, label: t("legal"), keywords: "privatesia kushtet ligjore privacy terms", onPress: () => router.push("/more/legal") },
        ],
      },
      {
        key: "account",
        title: t("section_account"),
        rows: [
          { key: "logout", icon: LogOut, color: C.gray, label: t("logout"), keywords: "dil dalje logout sign out", onPress: logout },
          // Mysafiri s'ka llogari për të fshirë. Fshirja duhet të jetë e gjetshme, jo e fshehur (Google Play).
          ...(provider
            ? [{ key: "delete", icon: Trash, color: C.red, label: t("delete_account"), keywords: "fshi llogarine delete account", destructive: true, onPress: () => router.push("/more/delete-account") }]
            : []),
        ],
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, language, region, shop, state.darkMode, night.prefs.auto, night.relevant, provider, whatsNewSeen, canEditDates, hasDue, canUndoBirth, undoBirth, noChild, canSetStatus, statusBadge]
  );

  const results = useMemo(
    () => searchSettings(sections.flatMap((s) => s.rows.map((row) => ({ ...row, section: s }))), query),
    [sections, query]
  );
  const searching = query.trim().length > 0;

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        <Text accessibilityRole="header" className="mb-2.5 mt-1 px-5 font-display text-3xl text-ink">
          {t("nav_more")}
        </Text>

        {/* Kërkimi: gjen edhe pa "ë/ç" dhe me fjalë të afërta. */}
        <View className="mx-4 mb-3.5 flex-row items-center rounded-xl bg-surface px-3" style={[shadows.soft, { minHeight: 40 }]}>
          <Search size={17} color={theme.inkFaint} strokeWidth={2.2} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("settings_search_ph")}
            placeholderTextColor={theme.inkFaint}
            accessibilityLabel={t("settings_search_ph")}
            returnKeyType="search"
            autoCorrect={false}
            className="ml-2.5 flex-1 font-body text-[15px] text-ink"
            style={{ paddingVertical: 8 }}
          />
          {searching ? (
            <Pressable onPress={() => setQuery("")} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("a11y_close")} className="h-7 w-7 items-center justify-center rounded-full bg-cream-soft">
              <X size={13} color={theme.inkSoft} strokeWidth={2.4} />
            </Pressable>
          ) : null}
        </View>

        {searching ? (
          results.length ? (
            <View className="mx-4 mb-6 overflow-hidden rounded-2xl bg-surface" style={shadows.soft}>
              {results.map((r, i) => (
                <SettingsRow key={r.key} row={r} last={i === results.length - 1} subtitle={r.section.title} />
              ))}
            </View>
          ) : (
            <View className="mx-4 items-center rounded-2xl bg-surface px-6 py-8" style={shadows.soft}>
              <Search size={22} color={theme.inkFaint} strokeWidth={2} />
              <Text className="mt-3 text-center font-body text-sm leading-5 text-ink-soft">{t("settings_no_results", { q: query.trim() })}</Text>
            </View>
          )
        ) : (
          <>
            {/* Profili: emri, email-i dhe bebi me moshën. */}
            <Pressable
              onPress={() => router.push("/more/profile")}
              accessibilityRole="button"
              accessibilityLabel={`${profile.parentName || t("add_your_name")}, ${t("profile_hint")}`}
              style={({ pressed }) => [shadows.soft, { opacity: pressed ? 0.9 : 1 }]}
              className="mx-4 mb-3 flex-row items-center rounded-2xl bg-surface px-3.5 py-3"
            >
              <View className="mr-3 h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-olive-bg">
                {profile.parentPhoto ? <Image source={{ uri: profile.parentPhoto }} className="h-12 w-12" /> : <UserRound size={22} color={theme.olive} strokeWidth={2} />}
              </View>
              <View className="flex-1">
                <Text className="font-bodySemibold text-[17px] text-ink" numberOfLines={1}>
                  {profile.parentName || t("add_your_name")}
                </Text>
                <Text className="mt-0.5 font-body text-xs text-ink-soft" numberOfLines={1}>
                  {email ?? t("profile_hint")}
                </Text>
                {babyName ? (
                  <View className="mt-1.5 flex-row items-center self-start rounded-full bg-olive-bg px-2.5 py-0.5">
                    <Baby size={13} color={theme.olive} strokeWidth={2.2} />
                    <Text className="ml-1.5 font-bodyMedium text-xs text-olive" numberOfLines={1}>
                      {babyAge ? `${babyName} · ${babyAge}` : babyName}
                    </Text>
                  </View>
                ) : null}
              </View>
              <ChevronRight size={18} color={theme.inkFaint} strokeWidth={2} />
            </Pressable>

            {isAdmin ? (
              <Pressable
                onPress={() => router.push("/more/admin")}
                accessibilityRole="button"
                accessibilityLabel="Paneli i adminit: porositë, produktet, ekspertët, raportimet dhe përrallat"
                style={({ pressed }) => [shadows.soft, { opacity: pressed ? 0.9 : 1 }]}
                className="mx-4 mb-3 flex-row items-center rounded-2xl bg-surface px-3.5 py-3"
              >
                <View className="mr-3">
                  <IconTile icon={ShieldCheck} color={C.indigo} size={34} />
                </View>
                <View className="flex-1">
                  <Text className="font-bodySemibold text-sm text-ink">Paneli i adminit</Text>
                  <Text className="mt-0.5 font-body text-xs text-ink-soft">Porositë, produktet, ekspertët, raportimet, përrallat</Text>
                </View>
                <ChevronRight size={18} color={theme.inkFaint} strokeWidth={2} />
              </Pressable>
            ) : null}

            {/* Qendra e kontrollit: tema, modaliteti i natës, gjuha. */}
            <View className="mx-4 mb-5 flex-row" style={{ gap: 10 }}>
              <ControlTile
                icon={Contrast}
                label={t("appearance")}
                value={state.darkMode ? t("appearance_dark") : t("appearance_light")}
                on={state.darkMode}
                color={C.indigo}
                role="switch"
                onPress={() => setDarkMode(!state.darkMode)}
              />
              {/* Modaliteti i natës ndizet menjëherë dhe hapet (më parë ndërronte vetëm orarin 22–06, ndaj ditën
                  dukej sikur s'bënte asgjë). Vetëm kur ka bebe të lindur. */}
              {night.relevant ? (
              <ControlTile
                icon={CloudMoon}
                label={t("night_title")}
                value={night.active ? t("night_on") : t("night_off")}
                on={night.active}
                color={C.orange}
                role="switch"
                onPress={() => {
                  if (night.active) {
                    setNightOverride("off");
                    return;
                  }
                  // "Mbyll" te modaliteti i natës të kthen këtu.
                  openNightModeFrom("/(main)/more");
                  router.navigate("/(main)/baby");
                }}
              />
              ) : null}
              <ControlTile
                text={language === "sq" ? "SQ" : "EN"}
                label={t("language")}
                value={language === "sq" ? t("language_sq") : t("language_en")}
                on
                color={C.blue}
                role="button"
                onPress={() => setLanguage(language === "sq" ? "en" : "sq")}
              />
            </View>

            {sections.slice(0, 3).map((s) => (
              <SectionCard key={s.key} section={s} />
            ))}

            {/* Ftesa për ekspertët: kartë më vete, që të lexohet si ftesë, jo si rresht menyje. */}
            <Pressable
              onPress={() => router.push("/more/doctor-registration")}
              accessibilityRole="button"
              accessibilityLabel={`${t("expert_cta_title")} ${t("expert_cta_sub")}`}
              style={({ pressed }) => [shadows.soft, { opacity: pressed ? 0.9 : 1 }]}
              className="mx-4 mb-5 flex-row items-center rounded-2xl bg-surface px-3.5 py-3"
            >
              <View className="mr-3">
                <IconTile icon={Stethoscope} color={C.teal} size={34} />
              </View>
              <View className="flex-1">
                <Text className="font-bodySemibold text-sm text-ink">{t("expert_cta_title")}</Text>
                <Text className="mt-0.5 font-body text-xs text-ink-soft">{t("expert_cta_sub")}</Text>
              </View>
              <ChevronRight size={18} color={theme.inkFaint} strokeWidth={2} />
            </Pressable>

            {/* Llogaria: e ndarë në fund, që të gjendet lehtë por të mos preket gabimisht. */}
            <SectionCard section={sections[3]} />

            <Text className="mt-2 text-center font-body text-[11px] text-ink-faint">
              {/* Nga app.json, që të mos mbetet "1.0.0" pas çdo publikimi. */}
              TROA v{Constants.expoConfig?.version ?? "1.0.0"}
            </Text>

            {/* Për fotot e app-it në rrjetet sociale; në app-in e dyqaneve s'shfaqet kurrë. */}
            {__DEV__ ? (
              <View className="mx-4 mt-4 flex-row items-center rounded-2xl bg-surface px-4 py-3.5" style={shadows.soft}>
                <View className="mr-3 flex-1">
                  <Text className="font-bodySemibold text-sm text-ink">{t("screenshot_mode")}</Text>
                  <Text className="mt-0.5 font-body text-xs leading-5 text-ink-soft">{t("screenshot_mode_hint")}</Text>
                </View>
                <ThemedSwitch value={screenshotMode} onValueChange={setScreenshotMode} accessibilityLabel={t("screenshot_mode")} />
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
