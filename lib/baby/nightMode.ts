import { useEffect, useState, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Modaliteti i natës (ora 3 e natës): ekran shumë i errët me ngjyrë të
 * ngrohtë, butona të mëdhenj për një dorë, pa animacione.
 *
 * Ndizet vetë natën (cilësim, i ndezur si parazgjedhje) ose me dorë. Kur
 * prindi e ndez/fik me dorë, zgjedhja vlen deri në mëngjes (07:00) — pastaj
 * rregulli automatik vazhdon si zakonisht.
 */

/** "digital" = ora me shifra; "analog" = ora e murit, e rrumbullakët, vetëm me vija. */
export type NightClockStyle = "digital" | "analog";
/**
 * Ngjyra e shkrimeve natën (ora, teksti, butonat). Parazgjedhja është argjendi (Meti, 13 dhjetor: pamja e re e
 * modalitetit, e bardhë/gri mbi qiellin e natës); e kuqja mbetet zgjedhje te cilësimet.
 */
export const NIGHT_TEXT_COLORS = ["red", "silver", "blue", "rose"] as const;
export type NightTextColor = (typeof NIGHT_TEXT_COLORS)[number];
export type NightPrefs = {
  auto: boolean;
  fromHour: number;
  toHour: number;
  clock: NightClockStyle;
  /** Ndriçimi i ekranit gjatë pamjes së natës (0–1); null = s'preket, mbetet ai i telefonit. */
  dimLevel: number | null;
  /** Fuqia e dritës (0–1), e mbajtur mend nga hera e fundit. */
  lightLevel: number;
  textColor: NightTextColor;
  /** Prindi e ka zgjedhur vetë ngjyrën te cilësimet (atëherë s'ndryshohet kur ndryshon parazgjedhja). */
  colorChosen?: boolean;
};
export type NightOverride = { mode: "on" | "off"; until: string } | null;

export const DEFAULT_NIGHT_PREFS: NightPrefs = { auto: true, fromHour: 22, toHour: 6, clock: "digital", dimLevel: 0.1, lightLevel: 0.4, textColor: "silver" };
/** Zgjedhjet e ndriçimit te cilësimet: shumë i ulët, i ulët, ose siç e ka telefoni. */
export const DIM_LEVELS = [0.04, 0.1, null] as const;
/** Zgjedhja me dorë skadon në këtë orë të mëngjesit. */
export const MORNING_HOUR = 7;

export function isNightTime(now: Date, prefs: Pick<NightPrefs, "fromHour" | "toHour">): boolean {
  const h = now.getHours();
  // E njëjta orë fillimi dhe mbarimi: orari s'ka gjatësi, pra s'ndizet vetë.
  if (prefs.fromHour === prefs.toHour) return false;
  return prefs.fromHour > prefs.toHour ? h >= prefs.fromHour || h < prefs.toHour : h >= prefs.fromHour && h < prefs.toHour;
}

/** 07:00 e ardhshme: sot nëse s'ka ardhur ende, përndryshe nesër. */
export function nextMorning(now: Date): Date {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), MORNING_HOUR);
  return now < today ? today : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, MORNING_HOUR);
}

export function nightModeActive(now: Date, prefs: NightPrefs, override: NightOverride): boolean {
  if (override && new Date(override.until).getTime() > now.getTime()) return override.mode === "on";
  return prefs.auto && isNightTime(now, prefs);
}

// --- Ruajtja e përbashkët (Home dhe cilësimet shohin të njëjtën gjë) ---------

const PREFS_KEY = "bebix_night_prefs_v1";
const OVERRIDE_KEY = "bebix_night_override_v1";

type Store = { prefs: NightPrefs; override: NightOverride; loaded: boolean };
let store: Store = { prefs: DEFAULT_NIGHT_PREFS, override: null, loaded: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function set(next: Partial<Store>) {
  store = { ...store, ...next };
  emit();
}

let loading = false;
function ensureLoaded() {
  if (store.loaded || loading) return;
  loading = true;
  void Promise.all([AsyncStorage.getItem(PREFS_KEY), AsyncStorage.getItem(OVERRIDE_KEY)])
    .then(([p, o]) => {
      const prefs = p ? cleanPrefs(JSON.parse(p) as Partial<NightPrefs>) : DEFAULT_NIGHT_PREFS;
      const override = o ? (JSON.parse(o) as NightOverride) : null;
      set({ prefs, override, loaded: true });
    })
    .catch(() => set({ loaded: true }));
}

const unit = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;

/** Cilësimet e ruajtura, me parazgjedhjet për çdo fushë të re ose të dëmtuar. */
export function cleanPrefs(raw: Partial<NightPrefs> | null | undefined): NightPrefs {
  const r = { ...DEFAULT_NIGHT_PREFS, ...(raw ?? {}) };
  return {
    ...r,
    dimLevel: r.dimLevel === null || unit(r.dimLevel) ? r.dimLevel : DEFAULT_NIGHT_PREFS.dimLevel,
    lightLevel: unit(r.lightLevel) ? r.lightLevel : DEFAULT_NIGHT_PREFS.lightLevel,
    // E kuqja e ruajtur pa u zgjedhur me dorë ishte parazgjedhja e vjetër: kalon te pamja e re.
    textColor: NIGHT_TEXT_COLORS.includes(r.textColor) && (r.textColor !== "red" || r.colorChosen) ? r.textColor : DEFAULT_NIGHT_PREFS.textColor,
  };
}

function savePrefs(patch: Partial<NightPrefs>) {
  const prefs = { ...store.prefs, ...patch };
  set({ prefs });
  AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs)).catch(() => {});
}

export function setNightAuto(auto: boolean) {
  savePrefs({ auto });
}

/** Orari i ndezjes vetë (orë të plota, 0–23). Fillimi dhe mbarimi s'mund të jenë e njëjta orë. */
export function setNightHours(fromHour: number, toHour: number) {
  const norm = (h: number) => ((Math.round(h) % 24) + 24) % 24;
  const from = norm(fromHour);
  const to = norm(toHour);
  if (from === to) return;
  savePrefs({ fromHour: from, toHour: to });
}

export function setNightClock(clock: NightClockStyle) {
  savePrefs({ clock });
}

export function setNightDim(dimLevel: number | null) {
  savePrefs({ dimLevel });
}

export function setNightTextColor(textColor: NightTextColor) {
  savePrefs({ textColor, colorChosen: true });
}

export function setNightLightLevel(lightLevel: number) {
  savePrefs({ lightLevel: Math.max(0, Math.min(1, lightLevel)) });
}

/** "22:00" */
export const hourLabel = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** Ndez ose fik me dorë, deri në mëngjes. */
// Ku të kthehet "Mbyll": kur modaliteti ndizet nga Cilësimet, mbyllja të çon atje, jo te kreu.
let returnTo: string | null = null;

/** Ndiz modalitetin e natës nga një ekran tjetër; "Mbyll" të kthen te ai ekran. */
export function openNightModeFrom(route: string, now: Date = new Date()) {
  setNightOverride("on", now);
  returnTo = route;
}

/** Ekrani ku të kthehet mbyllja (vetëm një herë), ose null kur modaliteti u ndez vetë ose nga kreu. */
export function takeNightReturn(): string | null {
  const route = returnTo;
  returnTo = null;
  return route;
}

export function setNightOverride(mode: "on" | "off", now: Date = new Date()) {
  if (mode === "off") returnTo = null;
  const override: NightOverride = { mode, until: nextMorning(now).toISOString() };
  set({ override });
  AsyncStorage.setItem(OVERRIDE_KEY, JSON.stringify(override)).catch(() => {});
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  ensureLoaded();
  return () => listeners.delete(l);
};

/** Gjendja e modalitetit të natës, e rillogaritur çdo minutë. */
export function useNightMode(): { active: boolean; prefs: NightPrefs; loaded: boolean } {
  const s = useSyncExternalStore(subscribe, () => store);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return { active: s.loaded && nightModeActive(now, s.prefs, s.override), prefs: s.prefs, loaded: s.loaded };
}
