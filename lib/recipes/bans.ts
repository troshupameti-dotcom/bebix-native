import { useCallback, useEffect, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ALLERGENS, type Allergen, type Recipe } from "@/lib/recipes/types";

/**
 * "Ushqime të ndaluara" (kërkesa e Metit, 7 dhjetor): alergjenët dhe ushqimet që i japin alergji fëmijës. Një recetë
 * që i përmend NUK del askund: as te lista, as te plani, as te propozimet, as te ngrirja, as te blerjet. Bashkë me to
 * ndalohen edhe alergjitë e shënuara te profili i bebit. Ruhet në telefon.
 */
export type FoodBans = { allergens: Allergen[]; foods: string[] };

const KEY = "bebix_food_bans_v1";
const EMPTY: FoodBans = { allergens: [], foods: [] };

let state: { loaded: boolean; bans: FoodBans } = { loaded: false, bans: EMPTY };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(bans: FoodBans) {
  state = { loaded: true, bans };
  listeners.forEach((l) => l());
}

function parse(raw: string | null): FoodBans {
  try {
    const o = raw ? (JSON.parse(raw) as Partial<FoodBans>) : null;
    const allergens = Array.isArray(o?.allergens) ? o.allergens.filter((a): a is Allergen => (ALLERGENS as readonly string[]).includes(a)) : [];
    const foods = Array.isArray(o?.foods) ? o.foods.filter((f): f is string => typeof f === "string" && f.length > 0) : [];
    return { allergens: [...new Set(allergens)], foods: [...new Set(foods)] };
  } catch {
    return EMPTY;
  }
}

function load(): Promise<void> {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => emit(parse(raw)))
    .catch(() => emit(EMPTY));
  return loading;
}

function save(bans: FoodBans) {
  emit(bans);
  void AsyncStorage.setItem(KEY, JSON.stringify(bans)).catch(() => {});
}

export function __resetFoodBansForTests() {
  state = { loaded: false, bans: EMPTY };
  loading = null;
}

/** A e përmend receta ndonjë alergjen ose ushqim të ndaluar (edhe si përbërës opsional). */
export function isRecipeBanned(r: Pick<Recipe, "allergens" | "ingredients">, allergens: readonly Allergen[], foods: readonly string[]): boolean {
  if (allergens.length && r.allergens.some((a) => allergens.includes(a))) return true;
  return foods.length > 0 && r.ingredients.some((i) => i.foodKey != null && foods.includes(i.foodKey));
}

export function withoutBanned<T extends Pick<Recipe, "allergens" | "ingredients">>(recipes: T[], allergens: readonly Allergen[], foods: readonly string[]): T[] {
  if (!allergens.length && !foods.length) return recipes;
  return recipes.filter((r) => !isRecipeBanned(r, allergens, foods));
}

/** Lista e ndalimeve dhe ndryshimet e saj (për ekranin "Ushqime të ndaluara" dhe për filtrin e recetave). */
export function useFoodBans() {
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

  const toggleAllergen = useCallback((a: Allergen) => {
    const b = state.bans;
    save({ ...b, allergens: b.allergens.includes(a) ? b.allergens.filter((x) => x !== a) : [...b.allergens, a] });
  }, []);
  const addFood = useCallback((foodKey: string) => {
    const b = state.bans;
    if (!b.foods.includes(foodKey)) save({ ...b, foods: [foodKey, ...b.foods] });
  }, []);
  const removeFood = useCallback((foodKey: string) => {
    const b = state.bans;
    save({ ...b, foods: b.foods.filter((x) => x !== foodKey) });
  }, []);

  return { bans: snap.bans, loaded: snap.loaded, toggleAllergen, addFood, removeFood };
}
