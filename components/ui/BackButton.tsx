import { useEffect, type ReactElement } from "react";
import { Pressable } from "react-native";
import { router, type Href } from "expo-router";
import {
  canDismissFocused, currentPath, decideBack, hardwareBackTarget, isTabRoot, lastPathInOtherSection, noteBackMove, notePush, originOf, pathHere, previousPath, rewindTo, sectionOf, type NavState,
} from "@/lib/navigation/history";
import { Icon } from "@/components/ui/Icon";
import { haptics } from "@/lib/haptics";
import { shadows } from "@/lib/shadows";
import { useTranslation } from "@/lib/i18n/LanguageContext";

/**
 * Kthehet aty ku ishte perdoruesi vertet.
 *
 * Tre raste, me kete radhe:
 *
 * 1. Erdhi nga nje pjese tjeter e app-it (p.sh. "Me shume" -> "Porosite e
 *    mia", qe rri te Dyqani). `router.back()` do ta kthente brenda
 *    Dyqanit, sepse aty u shtua ekrani — jo te "Me shume". Prandaj
 *    kthehemi shprehimisht aty prej nga erdhi (`originOf`, jo thjesht
 *    ekrani i meparshem: pas nderrimit te tab-it ai eshte tab-i tjeter).
 * 2. Levizje brenda se njejtes pjese: `router.back()` eshte i sakte dhe
 *    ruan animacionin e sistemit.
 * 3. S'ka histori fare (ekrani u hap nga njoftim, deep link ose pas nje
 *    `replace`): shkohet te `fallback`.
 */
/**
 * Kthim i shprehur te një pjesë tjetër (p.sh. Porositë → Cilësimet). Ekrani aktual hiqet më parë nga stiva e vet:
 * pa këtë "Porositë" mbetej e hapur në stivën e Dyqanit, dhe tab-i Dyqani apo "mbrapa" e radhës të çonin aty.
 */
function returnTo(path: string) {
  rewindTo(path);
  if (router.canDismiss() || canDismissFocused(navigation?.getRootState() as NavState | undefined)) router.dismiss();
  router.replace(path as Href);
}

let navigation: { getRootState(): unknown } | null = null;
/** Thirret nga rrënja e app-it me `useNavigationContainerRef()`, që kthimi të shohë stivat e hapura. */
export function registerNavigation(ref: { getRootState(): unknown }) {
  navigation = ref;
}

export function goBackOr(fallback: Href) {
  const current = currentPath();
  const decision = decideBack(originOf(current), current);
  noteBackMove();

  if (decision.kind === "goto") {
    returnTo(decision.path);
    return;
  }

  if (router.canGoBack()) {
    router.back();
    return;
  }

  // Fundi i stivës native, por ekrani mund të jetë arritur përmes disa
  // hapave brenda së njëjtës pjesë (shih lastPathInOtherSection) — kërko
  // më thellë në histori para se të dorëzohesh te fallback-u statik.
  const other = lastPathInOtherSection(current);
  if (other) rewindTo(other);
  router.replace((other ?? fallback) as Href);
}

/**
 * Butoni fizik "mbrapa" i Android-it, me të njëjtën logjikë si BackButton. true = u trajtua këtu;
 * false = e bën vetë sistemi (pop në stivë, ose tab-i i parë / dalja te rrënjët e tab-eve).
 */
export function hardwareBack(): boolean {
  const current = currentPath();
  const target = hardwareBackTarget(originOf(current), current);
  // Edhe kur kthimin e bën vetë sistemi, s'është hyrje e re në ekranin ku përfundon.
  noteBackMove();
  if (!target) return false;
  returnTo(target);
  return true;
}

/**
 * Hap një faqe të një pjese tjetër (p.sh. Cilësimet → Përrallat), me faqen kryesore të asaj pjese poshtë.
 * "Mbrapa" kthehet gjithmonë aty ku u shtyp, edhe kur sapo u rrëshqit mes skedave ose faqja ishte hapur më parë.
 */
export function openFromHere(path: Href) {
  notePush();
  router.push(path, { withAnchor: true });
}

/**
 * Hap një faqe nga ekranet që shihen edhe brenda Cilësimeve (produkti, postimi, përralla): brenda së njëjtës pjesë
 * kur mundet, përndryshe te pjesa e vet me kthim aty ku u shtyp.
 */
export function openHere(path: string) {
  const current = currentPath();
  const target = pathHere(path, current);
  const clean = target.replace(/^\/\(main\)/, "");
  if (!current || sectionOf(clean) === sectionOf(current) || isTabRoot(clean)) router.push(target as Href);
  else openFromHere(target as Href);
}

type RemovedEvent = { data: { action: object } };
type ScreenNavigation = { addListener: (type: "removed", callback: (e: RemovedEvent) => void) => () => void };

/**
 * Rrëshqitja "mbrapa" e iPhone-it. Atë e bën vetë sistemi, pa kaluar nga goBackOr: nga Cilësimet → Përrallat →
 * rrëshqitje përfundonte te kreu i Bebit (Meti, 23 dhjetor). Vetëm gjesti native e ka `source` te veprimi POP;
 * `router.dismiss()` dhe `router.back()` s'e kanë.
 */
function onScreenRemoved(e: RemovedEvent) {
  const { type, source } = e.data.action as { type?: string; source?: string };
  if (type !== "POP" || !source) return;
  // Pas përfundimit të heqjes: gjendja e navigimit dhe historiku këtu janë ende në mes të lëvizjes.
  setTimeout(() => {
    // Poshtë ka ende një faqe tjetër (Porositë → produkti → rrëshqitje): kthimi është i saktë.
    if (canDismissFocused(navigation?.getRootState() as NavState | undefined)) return;
    // Rruga e re mund të jetë shënuar tashmë ose jo: faqja që u mbyll është e fundit që s'është faqe kryesore.
    const current = currentPath();
    const closed = isTabRoot(current) ? previousPath() : current;
    const target = hardwareBackTarget(originOf(closed), closed);
    if (!target) return;
    noteBackMove();
    rewindTo(target);
    router.replace(target as Href);
  }, 0);
}

function SwipeBackScope({ navigation: screen, children }: { navigation: ScreenNavigation; children: ReactElement }) {
  useEffect(() => {
    const unsubscribe = screen.addListener("removed", onScreenRemoved);
    // Ngjarja vjen pasi ekrani çmontohet: çregjistrimi pret një çast (dokumentimi i expo-router).
    return () => queueMicrotask(unsubscribe);
  }, [screen]);
  return children;
}

/** `screenLayout` i stivave të pjesëve (Bebi, Dyqani, Ushqim, Komuniteti, Cilësimet). */
export function swipeBackLayout({ navigation: screen, children }: { navigation: unknown; children: ReactElement }) {
  return <SwipeBackScope navigation={screen as ScreenNavigation}>{children}</SwipeBackScope>;
}

type BackButtonProps = {
  /** Ku të shkojë kur s'ka ekran mbrapa. */
  fallback?: Href;
  /** Sjellje e veçantë (p.sh. hapi i mëparshëm i një formulari me hapa). */
  onPress?: () => void;
  /** "close" për ekranet modale (✕), "back" për të tjerat (‹). */
  variant?: "back" | "close";
  /** Vetëm hapësira (p.sh. "mr-3"), jo pamja. */
  className?: string;
};

/**
 * Butoni i vetëm i kthimit në krejt app-in: e njëjta pamje, i njëjti vend,
 * zonë prekjeje 44pt (minimumi i Apple-it), etiketë për lexuesit e ekranit,
 * dhe ngjyra që ndjekin temën.
 */
export function BackButton({ fallback = "/", onPress, variant = "back", className = "" }: BackButtonProps) {
  const { t } = useTranslation();
  const isClose = variant === "close";

  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        if (onPress) onPress();
        else goBackOr(fallback);
      }}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={isClose ? t("a11y_close") : t("a11y_back")}
      style={shadows.soft}
      className={`h-10 w-10 items-center justify-center rounded-full bg-surface active:opacity-70 ${className}`}
    >
      <Icon name={isClose ? "close" : "chevronLeft"} size={18} color="#2C271F" />
    </Pressable>
  );
}
