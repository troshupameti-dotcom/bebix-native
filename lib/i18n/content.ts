import { useSyncExternalStore } from "react";
import { contentHash } from "@/lib/i18n/contentHash";
import type { Language } from "@/lib/i18n/translations";
import type { Food, Recipe, ServeByAge, Unit } from "@/lib/recipes/types";

/**
 * Gjuha e përmbajtjes (recetat, ushqimet, produktet, temat e Komunitetit). Përmbajtja shkruhet shqip te baza; kur
 * app-i është anglisht, çdo tekst kërkohet te fjalori `content/i18n/content-en.json` sipas vetë tekstit shqip. Po u
 * ndryshua një tekst nga paneli, ai del shqip derisa të përkthehet: kurrë një përkthim i vjetër për një tekst të ri.
 *
 * Gjuha mbahet jashtë React-it, që ta lexojnë edhe funksionet pa ekran (`ingredientLine`, `mapRow`). E vendos vetëm
 * `LanguageProvider`.
 */
let current: Language = "sq";
const listeners = new Set<() => void>();

export const getContentLang = (): Language => current;

export function setContentLang(lang: Language): void {
  if (lang === current) return;
  current = lang;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useContentLang = (): Language => useSyncExternalStore(subscribe, getContentLang, getContentLang);

let dictionary: Record<string, string> | null = null;

/** Fjalori ngarkohet vetëm herën e parë që duhet anglishtja. */
function english(): Record<string, string> {
  dictionary ??= require("@/content/i18n/content-en.json") as Record<string, string>;
  return dictionary;
}

/** Teksti në gjuhën e app-it; pa përkthim kthehet ashtu siç është. */
export function localize(text: string, lang: Language = current): string {
  if (lang !== "en" || !text) return text;
  return english()[contentHash(text)] ?? text;
}

const serve = (s: ServeByAge): ServeByAge => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, localize(v, "en")]));

// Çdo recetë dhe ushqim përkthehet një herë; i njëjti objekt kthehet sërish, që listat të mos rivizatohen kot.
const recipes = new WeakMap<Recipe, Recipe>();
const foods = new WeakMap<Food, Food>();

export function localizeRecipe(r: Recipe, lang: Language = current): Recipe {
  if (lang !== "en") return r;
  const hit = recipes.get(r);
  if (hit) return hit;
  const en = (s: string) => localize(s, "en");
  const out: Recipe = {
    ...r,
    title: en(r.title),
    summary: en(r.summary),
    yieldNote: en(r.yieldNote),
    ingredients: r.ingredients.map((i) => ({ ...i, name: en(i.name) })),
    steps: r.steps.map(en),
    serveByAge: serve(r.serveByAge),
    storageNote: en(r.storageNote),
    freezerNote: en(r.freezerNote),
    reheatNote: en(r.reheatNote),
    chokingNote: en(r.chokingNote),
    familyTip: en(r.familyTip),
  };
  recipes.set(r, out);
  return out;
}

export function localizeFood(f: Food, lang: Language = current): Food {
  if (lang !== "en") return f;
  const hit = foods.get(f);
  if (hit) return hit;
  const out: Food = { ...f, name: localize(f.name, "en"), tip: localize(f.tip, "en"), serveByAge: serve(f.serveByAge) };
  foods.set(f, out);
  return out;
}

const UNIT_EN: Record<Unit, string> = { g: "g", ml: "ml", copë: "pcs", "lugë gjelle": "tbsp", "lugë çaji": "tsp", filxhan: "cup" };

/** Njësia vetëm për shfaqje: te të dhënat mbetet shqip, sepse me të llogariten gramët dhe blerjet. */
export const unitText = (unit: Unit, lang: Language = current): string => (lang === "en" ? (UNIT_EN[unit] ?? unit) : unit);
