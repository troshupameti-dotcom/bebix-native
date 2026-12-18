import recipesSq from "@/content/recipes/sq.json";
import { createElement } from "react";
import { act, create } from "react-test-renderer";
import { BUNDLED_FOODS, findFood, useFoods } from "@/lib/recipes/foods";
import { cachedRecipes } from "@/lib/recipes/api";
import { distinctRows, ingredientLine } from "@/lib/recipes/catalog";
import { recipeServings } from "@/lib/recipes/mealLog";
import { amountText, portionsOf, shoppingList } from "@/lib/recipes/planner";
import { localize, localizeFood, localizeRecipe, setContentLang } from "@/lib/i18n/content";
import type { Recipe } from "@/lib/recipes/types";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

jest.mock("@/lib/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({}) }) } }));

afterEach(() => act(() => setContentLang("sq")));

/** Tekste që janë njësoj në të dyja gjuhët. */
const SAME = new Set(["amaranth", "bok choy", "bulgur", "edamame", "guava", "halibut", "kefir", "mango", "pomelo", "quinoa", "salmon", "spelt", "tahini", "taro", "tempeh", "tilapia", "tofu"]);
const { recipes } = cachedRecipes();

const texts = (r: Recipe) => [
  r.title, r.summary, r.yieldNote, r.storageNote, r.freezerNote, r.reheatNote, r.chokingNote, r.familyTip,
  ...r.steps, ...Object.values(r.serveByAge), ...r.ingredients.map((i) => i.name),
];

describe("përmbajtja anglisht", () => {
  it("çdo tekst i recetave dhe ushqimeve që vijnë me app-in ka përkthim", () => {
    expect(recipes.length).toBe(recipesSq.length);
    const all = [...recipes.flatMap(texts), ...BUNDLED_FOODS.flatMap((f) => [f.name, f.tip, ...Object.values(f.serveByAge)])];
    const missing = [...new Set(all.filter((s) => s && !SAME.has(s.toLowerCase()) && localize(s, "en") === s))];
    expect(missing).toEqual([]);
  });

  it("shqipja mbetet e paprekur dhe teksti i panjohur del ashtu siç është", () => {
    expect(localizeRecipe(recipes[0], "sq")).toBe(recipes[0]);
    expect(localizeFood(BUNDLED_FOODS[0], "sq")).toBe(BUNDLED_FOODS[0]);
    expect(localize("Një tekst i ri nga paneli", "en")).toBe("Një tekst i ri nga paneli");
  });

  it("llogaritjet dalin njësoj në të dyja gjuhët: porcionet dhe lista e blerjeve", () => {
    for (const r of recipes) {
      const en = localizeRecipe(r, "en");
      expect([r.slug, portionsOf(en), recipeServings(en)]).toEqual([r.slug, portionsOf(r), recipeServings(r)]);
      const count = (x: Recipe, foods = BUNDLED_FOODS) => shoppingList([{ recipe: x, count: 1 }], foods).flatMap((g) => g.items).length;
      expect([r.slug, count(en, BUNDLED_FOODS.map((f) => localizeFood(f, "en")))]).toEqual([r.slug, count(r)]);
    }
  });

  it("njësitë përkthehen vetëm në shfaqje", () => {
    const carrot = { name: "carrot", amount: 2, unit: "copë" as const };
    const oil = { amounts: [{ unit: "lugë gjelle" as const, amount: 1.5 }, { unit: "copë" as const, amount: 5 }] };
    expect(amountText(oil)).toBe("1½ lugë gjelle + 5 copë");
    setContentLang("en");
    expect(ingredientLine(carrot)).toBe("2 × carrot");
    expect(amountText(oil)).toBe("1½ tbsp + 5 pcs");
  });

  it("ushqimet ndërrojnë gjuhën menjëherë kur ndryshon gjuha e app-it", async () => {
    let name = "";
    function Probe() {
      name = useFoods()[0].name;
      return null;
    }
    await act(async () => {
      create(createElement(Probe));
    });
    const before = name;
    act(() => setContentLang("en"));
    expect(name).toBe(localize(before, "en"));
    expect(findFood(BUNDLED_FOODS[0].foodKey)?.name).toBe(localize(before, "en"));
  });
});

it("distinctRows: një recetë del vetëm në një rresht", () => {
  const r = (slug: string) => ({ slug });
  const rows = distinctRows([[r("a"), r("b"), r("c")], [r("b"), r("c"), r("d")], [r("a"), r("d")]], ["a"], 1);
  expect(rows.map((x) => x.map((y) => y.slug))).toEqual([["b"], ["c"], ["d"]]);
});
