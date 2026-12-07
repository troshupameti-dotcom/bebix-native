import { useCallback, useEffect, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { nutritionFor } from "@/lib/recipes/nutrition";
import type { Recipe } from "@/lib/recipes/types";

/**
 * Statistikat e ushqimit (Meti, 7 dhjetor): kalori, proteina, karbohidrate dhe yndyrna që merr bebi ose mami, sipas
 * vakteve të shënuara. Receta për bebin shkon te bebi, receta e të rriturve te mami.
 *
 * Vlerat janë të përafërta: përbërësit e recetës × vlerat e USDA për 100 g (`content/recipes/nutrition.ts`), pjesëtuar
 * me porcionet e recetës ("4 porcione bebe"). Copat, lugët dhe ml-të kthehen në gram me pesha tipike. Një përbërës pa
 * vlera (p.sh. erëzat) s'numërohet. Asnjë "duhet të hajë": vetëm çfarë u shënua.
 */
export type MealWho = "baby" | "mom";
export type Macros = { kcal: number; protein: number; carbs: number; fat: number };
export type MealLogEntry = Macros & { id: string; at: string; slug: string; title: string; who: MealWho; portions: number };

const KEY = "bebix_meal_log_v1";
/** Mbahen vetëm 400 ditët e fundit, që ruajtja të mos rritet pa fund. */
const KEEP_MS = 400 * 86_400_000;

/** Pesha tipike e një cope (g), për përbërësit që shkruhen me copë. */
const PIECE_G: Record<string, number> = {
  apple: 180, pear: 170, carrot: 60, potato: 170, onion: 110, quince: 200, avocado: 150, banana: 115, zucchini: 200,
  egg: 50, celery: 40, tomato: 120, leek: 90, bread: 30, pepper: 120, filo: 20, lemon: 60, mushroom: 18, chicken: 120,
  garlic: 3, grapes: 5, strawberry: 12, eggplant: 450, sweet_potato: 130, beetroot: 80, parsnip: 130, prunes: 9,
  asparagus: 16, turnip: 120, nectarine: 140, persimmon: 170, dates: 8, peach: 150, plum: 65, kiwi: 75, orange: 130,
  mango: 200, cucumber: 300, apricot: 35, fig: 50,
};
const UNIT_G: Record<string, number> = { g: 1, ml: 1, "lugë gjelle": 15, "lugë çaji": 5, filxhan: 240 };

const ZERO: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
const add = (a: Macros, b: Macros): Macros => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat });
const times = (a: Macros, f: number): Macros => ({ kcal: a.kcal * f, protein: a.protein * f, carbs: a.carbs * f, fat: a.fat * f });

/** Sa porcione bën receta (numri i parë te "4 porcione bebe"); 1 kur s'shkruhet. */
export function recipeServings(r: Pick<Recipe, "yieldNote">): number {
  const n = Number(/(\d+)/.exec(r.yieldNote ?? "")?.[1]);
  return Number.isFinite(n) && n > 0 && n <= 24 ? n : 1;
}

/** Vlerat e një porcioni të recetës (të përafërta). */
export function recipeMacrosPerServing(r: Pick<Recipe, "ingredients" | "yieldNote">): Macros {
  let total = ZERO;
  for (const i of r.ingredients) {
    if (!i.foodKey || i.optional) continue;
    const per = nutritionFor(i.foodKey)?.per100g;
    if (!per) continue;
    const grams = i.unit === "copë" ? (PIECE_G[i.foodKey] ?? 0) * i.amount : (UNIT_G[i.unit] ?? 0) * i.amount;
    if (!(grams > 0)) continue;
    total = add(total, times({ kcal: per.kcal, protein: per.protein, carbs: per.carbs, fat: per.fat }, grams / 100));
  }
  return times(total, 1 / recipeServings(r));
}

// ---- Ruajtja --------------------------------------------------------------------------------------------------------

let state: { loaded: boolean; list: MealLogEntry[] } = { loaded: false, list: [] };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(list: MealLogEntry[]) {
  state = { loaded: true, list };
  listeners.forEach((l) => l());
}

function load(): Promise<void> {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      const list = raw ? (JSON.parse(raw) as MealLogEntry[]) : [];
      emit(Array.isArray(list) ? list.filter((e) => e && typeof e.at === "string" && (e.who === "baby" || e.who === "mom")) : []);
    })
    .catch(() => emit([]));
  return loading;
}

function persist(list: MealLogEntry[]) {
  const cutoff = Date.now() - KEEP_MS;
  const kept = list.filter((e) => new Date(e.at).getTime() >= cutoff);
  emit(kept);
  void AsyncStorage.setItem(KEY, JSON.stringify(kept)).catch(() => {});
}

export function __resetMealLogForTests() {
  state = { loaded: false, list: [] };
  loading = null;
}

/** Shënon një vakt (pa pritur ngarkimin: shtohet te lista sapo të ngarkohet). */
export async function logMeal(recipe: Pick<Recipe, "slug" | "title" | "ingredients" | "yieldNote">, who: MealWho, portions = 1, at = new Date()): Promise<MealLogEntry> {
  await load();
  const m = times(recipeMacrosPerServing(recipe), portions);
  const entry: MealLogEntry = { id: `${at.getTime()}-${Math.round(Math.random() * 1e6)}`, at: at.toISOString(), slug: recipe.slug, title: recipe.title, who, portions, ...m };
  persist([entry, ...state.list]);
  return entry;
}

export function useMealLog() {
  const snap = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
  useEffect(() => {
    void load();
  }, []);
  const remove = useCallback((id: string) => persist(state.list.filter((e) => e.id !== id)), []);
  return { list: snap.list, loaded: snap.loaded, remove };
}

// ---- Statistikat ----------------------------------------------------------------------------------------------------

export type StatsPeriod = "day" | "week" | "month";

/** Fillimi i periudhës (ora lokale): sot, e hëna e kësaj jave, dita e parë e muajit. */
export function periodStart(period: StatsPeriod, now: Date): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  if (period === "month") d.setDate(1);
  return d;
}

/** Totali, mesatarja në ditë (ditët e kaluara të periudhës, me sot) dhe vaktet e periudhës për një person. */
export function mealStats(list: MealLogEntry[], who: MealWho, period: StatsPeriod, now: Date) {
  const from = periodStart(period, now).getTime();
  const entries = list.filter((e) => e.who === who && new Date(e.at).getTime() >= from && new Date(e.at).getTime() <= now.getTime());
  const total = entries.reduce<Macros>((s, e) => add(s, e), ZERO);
  const days = Math.max(1, Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - from) / 86_400_000) + 1);
  return { entries, total, perDay: times(total, 1 / days), days };
}

/** Kaloritë për secilën nga 7 ditët e fundit (për grafikun e vogël), nga më e vjetra te sot. */
export function last7Days(list: MealLogEntry[], who: MealWho, now: Date): { day: Date; kcal: number }[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (6 - i));
    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    const kcal = list
      .filter((e) => e.who === who && new Date(e.at) >= day && new Date(e.at) < next)
      .reduce((s, e) => s + e.kcal, 0);
    return { day, kcal };
  });
}
