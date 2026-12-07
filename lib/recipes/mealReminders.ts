import { useEffect, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setLocalReminder } from "@/lib/notifications";
import { addDays, isoDay, parseDay, slotKey, type PlanMap } from "@/lib/recipes/planner";
import { MEAL_TYPES, type MealType } from "@/lib/recipes/types";

/**
 * Kujtesa e vaktit të radhës (Meti, 7 dhjetor): njoftim lokal 30 minuta para çdo vakti të planit të javës, për 7
 * ditët e ardhshme. Vetëm në telefon (si kujtesat e tjera që i ndez prindi), pa server dhe pa push. Rinovohen sa herë
 * hapet plani ose ndryshon; vaktet bosh s'kujtohen.
 */
export const MEAL_TIMES: Record<MealType, { hour: number; minute: number }> = {
  breakfast: { hour: 8, minute: 0 },
  lunch: { hour: 12, minute: 30 },
  snack: { hour: 16, minute: 0 },
  dinner: { hour: 18, minute: 30 },
};
export const REMIND_BEFORE_MIN = 30;
const DAYS_AHEAD = 7;
const KEY = "bebix_meal_reminders_v1";

export type MealReminder = { id: string; at: Date; day: string; meal: MealType; slug: string };

/** Kujtesat e 7 ditëve të ardhshme për vaktet e plotësuara, nga më e afërta; ato që kanë kaluar s'hyjnë. */
export function upcomingMealReminders(plan: PlanMap, now: Date, days = DAYS_AHEAD): MealReminder[] {
  const today = isoDay(now);
  const out: MealReminder[] = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(today, i);
    for (const meal of MEAL_TYPES) {
      const slug = plan[slotKey(day, meal)];
      if (!slug) continue;
      const at = parseDay(day);
      at.setHours(MEAL_TIMES[meal].hour, MEAL_TIMES[meal].minute - REMIND_BEFORE_MIN, 0, 0);
      if (at.getTime() <= now.getTime()) continue;
      out.push({ id: `bebix-meal-${day}-${meal}`, at, day, meal, slug });
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}

/** Ora e vaktit si "12:30". */
export const mealTime = (meal: MealType) => `${MEAL_TIMES[meal].hour}:${String(MEAL_TIMES[meal].minute).padStart(2, "0")}`;

type Saved = { enabled: boolean; ids: string[]; sig: string };
let state: { loaded: boolean; saved: Saved } = { loaded: false, saved: { enabled: false, ids: [], sig: "" } };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(saved: Saved) {
  state = { loaded: true, saved };
  listeners.forEach((l) => l());
}

function load(): Promise<void> {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      const v = raw ? (JSON.parse(raw) as Partial<Saved>) : {};
      emit({ enabled: v.enabled === true, ids: Array.isArray(v.ids) ? v.ids.filter((x) => typeof x === "string") : [], sig: typeof v.sig === "string" ? v.sig : "" });
    })
    .catch(() => emit({ enabled: false, ids: [], sig: "" }));
  return loading;
}

function save(saved: Saved) {
  emit(saved);
  void AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {});
}

export function __resetMealRemindersForTests() {
  state = { loaded: false, saved: { enabled: false, ids: [], sig: "" } };
  loading = null;
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Ndez/fik kujtesat dhe planifikon listën e re (heq të vjetrat). Kur s'ka ndryshuar asgjë, s'bën asgjë. Kthen false
 * kur s'ka leje për njoftime (atëherë kujtesat mbeten të fikura). Thirrjet radhiten, që të mos përzihen.
 */
export function syncMealReminders(enabled: boolean, reminders: MealReminder[], text: (r: MealReminder) => { title: string; body: string }): Promise<boolean> {
  const run = queue.then(() => doSync(enabled, reminders, text));
  queue = run.catch(() => {});
  return run;
}

async function doSync(enabled: boolean, reminders: MealReminder[], text: (r: MealReminder) => { title: string; body: string }): Promise<boolean> {
  await load();
  // Ndërkohë mund të ketë kaluar ora e ndonjë kujtese: ato s'planifikohen.
  const now = Date.now();
  const list = enabled ? reminders.filter((r) => r.at.getTime() > now) : [];
  const sig = list.map((r) => `${r.id}:${r.slug}:${r.at.getTime()}`).join("|");
  const prev = state.saved;
  if (prev.enabled === enabled && prev.sig === sig) return true;
  const keep = new Set(list.map((r) => r.id));
  for (const id of prev.ids) if (!keep.has(id)) await setLocalReminder(id, null);
  const done: string[] = [];
  for (const r of list) {
    const { title, body } = text(r);
    const ok = await setLocalReminder(r.id, { title, body, date: r.at, data: { type: "meal", slug: r.slug } });
    if (!ok) {
      // Pa leje: hiqen ato që u planifikuan tani dhe kujtesa fiket.
      for (const id of done) await setLocalReminder(id, null);
      save({ enabled: false, ids: [], sig: "" });
      return false;
    }
    done.push(r.id);
  }
  save({ enabled, ids: done, sig });
  return true;
}

/** A janë ndezur kujtesat e vakteve (ndizen dhe fiken me `syncMealReminders`). */
export function useMealReminders() {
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
  return { enabled: snap.saved.enabled, loaded: snap.loaded };
}
