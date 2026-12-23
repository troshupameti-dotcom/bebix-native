import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Language } from "@/lib/i18n/translations";
import { SHOP_OPEN } from "@/lib/shop/open";
import { SHIPPING_COUNTRIES, type ShipCountry } from "@/lib/shop/shipping";

/**
 * Vendi i prindit (Meti, 20 dhjetor): pyetet para hyrjes së parë dhe ndryshohet te Cilësimet. Prej tij varen gjuha e
 * propozuar dhe Dyqani, që del vetëm ku dërgojmë (Kosovë, Shqipëri, Maqedoni e Veriut). Ruhet vetëm në telefon.
 *
 * Jashtë React-it (si lib/demo/screenshotMode.ts), që ta lexojnë edhe funksionet pa ekran.
 */
const KEY = "bebix_region_v1";
const ONBOARDING_KEY = "bebix_onboarding_seen";

export type Region = { code: string; en: string; sq: string };

const SHIPPING: Region[] = SHIPPING_COUNTRIES.map(({ code, en, sq }) => ({ code, en, sq }));
const REST: Region[] = [
  { code: "AU", en: "Australia", sq: "Australi" },
  { code: "AT", en: "Austria", sq: "Austri" },
  { code: "BE", en: "Belgium", sq: "Belgjikë" },
  { code: "BA", en: "Bosnia and Herzegovina", sq: "Bosnjë dhe Hercegovinë" },
  { code: "BG", en: "Bulgaria", sq: "Bullgari" },
  { code: "CA", en: "Canada", sq: "Kanada" },
  { code: "HR", en: "Croatia", sq: "Kroaci" },
  { code: "CZ", en: "Czechia", sq: "Çeki" },
  { code: "DK", en: "Denmark", sq: "Danimarkë" },
  { code: "FI", en: "Finland", sq: "Finlandë" },
  { code: "FR", en: "France", sq: "Francë" },
  { code: "DE", en: "Germany", sq: "Gjermani" },
  { code: "GR", en: "Greece", sq: "Greqi" },
  { code: "HU", en: "Hungary", sq: "Hungari" },
  { code: "IE", en: "Ireland", sq: "Irlandë" },
  { code: "IT", en: "Italy", sq: "Itali" },
  { code: "LU", en: "Luxembourg", sq: "Luksemburg" },
  { code: "ME", en: "Montenegro", sq: "Mal i Zi" },
  { code: "NL", en: "Netherlands", sq: "Holandë" },
  { code: "NO", en: "Norway", sq: "Norvegji" },
  { code: "PL", en: "Poland", sq: "Poloni" },
  { code: "PT", en: "Portugal", sq: "Portugali" },
  { code: "RO", en: "Romania", sq: "Rumani" },
  { code: "RS", en: "Serbia", sq: "Serbi" },
  { code: "SK", en: "Slovakia", sq: "Sllovaki" },
  { code: "SI", en: "Slovenia", sq: "Slloveni" },
  { code: "ES", en: "Spain", sq: "Spanjë" },
  { code: "SE", en: "Sweden", sq: "Suedi" },
  { code: "CH", en: "Switzerland", sq: "Zvicër" },
  { code: "TR", en: "Turkey", sq: "Turqi" },
  { code: "GB", en: "United Kingdom", sq: "Mbretëria e Bashkuar" },
  { code: "US", en: "United States", sq: "Shtetet e Bashkuara" },
];
/** "ZZ" = vend që s'është në listë. */
const OTHER: Region = { code: "ZZ", en: "Other country", sq: "Vend tjetër" };
const ALL = [...SHIPPING, ...REST, OTHER];

/** Vendet ku dërgojmë të parat, pastaj sipas alfabetit të gjuhës, "Vend tjetër" në fund. */
export const regionsFor = (lang: Language): Region[] => [
  ...SHIPPING,
  ...[...REST].sort((a, b) => a[lang].localeCompare(b[lang], lang)),
  OTHER,
];

export const regionName = (code: string | null, lang: Language): string => ALL.find((r) => r.code === code)?.[lang] ?? "";

/** Gjuha e propozuar; anglishtja kudo tjetër. Prindi e ndërron lirisht. */
export const languageForRegion = (code: string): Language => (code === "XK" || code === "AL" ? "sq" : "en");

export const isShipCountry = (code: string | null): code is ShipCountry => SHIPPING.some((r) => r.code === code);

let region: string | null = null;
const listeners = new Set<() => void>();
const emit = (next: string | null) => {
  region = next;
  listeners.forEach((l) => l());
};

export const getRegion = () => region;

/** Pa vend të zgjedhur Dyqani mbetet: te çdo instalim i ri ekrani i vendit del para tij. */
export const isShopAvailable = () => SHOP_OPEN && (region === null || isShipCountry(region));

/** Thirret para hyrjes në app (useOnboardingStatus). Instalimet para 20 dhjetorit ishin vetëm për Kosovën. */
export async function loadRegion(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw && ALL.some((r) => r.code === raw)) {
      if (raw !== region) emit(raw);
    } else if (region === null && (await AsyncStorage.getItem(ONBOARDING_KEY)) === "true") {
      setRegion("XK");
    }
  } catch {
    // pa ruajtje: pyetet si herën e parë
  }
}

export function setRegion(code: string): void {
  emit(code);
  AsyncStorage.setItem(KEY, code).catch(() => {});
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useRegion = (): string | null => useSyncExternalStore(subscribe, getRegion, getRegion);
export const useShopAvailable = (): boolean => useSyncExternalStore(subscribe, isShopAvailable, isShopAvailable);

export function __resetRegionForTests(code: string | null = null) {
  emit(code);
}
