/**
 * Ushqimet e ndaluara (receta s'del kurrë) dhe statistikat e ushqimit (kalori, proteina, karbohidrate, yndyrna).
 */
import { isRecipeBanned, withoutBanned } from "@/lib/recipes/bans";
import { last7Days, mealStats, periodStart, recipeMacrosPerServing, recipeServings, type MealLogEntry } from "@/lib/recipes/mealLog";
import type { Recipe } from "@/lib/recipes/types";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const recipe = (over: Partial<Recipe>): Pick<Recipe, "slug" | "title" | "allergens" | "ingredients" | "yieldNote"> => ({
  slug: "r",
  title: "Receta",
  allergens: [],
  ingredients: [],
  yieldNote: "2 porcione bebe",
  ...over,
});

describe("ushqimet e ndaluara", () => {
  const omelette = recipe({ slug: "omelete", allergens: ["egg"], ingredients: [{ name: "Vezë", amount: 2, unit: "copë", foodKey: "egg" }] });
  const berries = recipe({ slug: "luleshtrydhe", ingredients: [{ name: "Luleshtrydhe", amount: 5, unit: "copë", foodKey: "strawberry", optional: true }] });
  const carrot = recipe({ slug: "karotë", ingredients: [{ name: "Karotë", amount: 1, unit: "copë", foodKey: "carrot" }] });

  it("alergjeni i ndaluar e heq recetën", () => {
    expect(isRecipeBanned(omelette, ["egg"], [])).toBe(true);
    expect(isRecipeBanned(carrot, ["egg"], [])).toBe(false);
  });

  it("ushqimi i ndaluar e heq recetën, edhe kur është opsional", () => {
    expect(isRecipeBanned(berries, [], ["strawberry"])).toBe(true);
    expect(withoutBanned([omelette, berries, carrot], ["egg"], ["strawberry"]).map((r) => r.slug)).toEqual(["karotë"]);
  });

  it("pa ndalime, lista mbetet e njëjta", () => {
    const list = [omelette, carrot];
    expect(withoutBanned(list, [], [])).toBe(list);
  });
});

describe("statistikat e ushqimit", () => {
  it("porcionet nga 'N porcione bebe'", () => {
    expect(recipeServings({ yieldNote: "4 porcione bebe" })).toBe(4);
    expect(recipeServings({ yieldNote: "" })).toBe(1);
  });

  it("vlerat e një porcioni: gramët e përbërësve × USDA / porcionet", () => {
    const oneEgg = recipeMacrosPerServing(recipe({ yieldNote: "1 porcion", ingredients: [{ name: "Vezë", amount: 1, unit: "copë", foodKey: "egg" }] }));
    expect(oneEgg.kcal).toBeGreaterThan(50);
    expect(oneEgg.kcal).toBeLessThan(100);
    expect(oneEgg.protein).toBeGreaterThan(4);
    const half = recipeMacrosPerServing(recipe({ yieldNote: "2 porcione", ingredients: [{ name: "Vezë", amount: 1, unit: "copë", foodKey: "egg" }] }));
    expect(half.kcal).toBeCloseTo(oneEgg.kcal / 2, 5);
  });

  it("përbërësit pa vlera ose opsionalë s'numërohen", () => {
    const m = recipeMacrosPerServing(recipe({ ingredients: [{ name: "Kripë", amount: 1, unit: "lugë çaji", foodKey: null }, { name: "Vezë", amount: 1, unit: "copë", foodKey: "egg", optional: true }] }));
    expect(m.kcal).toBe(0);
  });

  const now = new Date(2026, 11, 9, 18, 0); // e mërkurë
  const entry = (who: "baby" | "mom", at: Date, kcal: number): MealLogEntry => ({ id: String(at.getTime()) + who, at: at.toISOString(), slug: "r", title: "R", who, portions: 1, kcal, protein: 1, carbs: 2, fat: 3 });
  const list = [
    entry("baby", new Date(2026, 11, 9, 8), 100),
    entry("baby", new Date(2026, 11, 8, 12), 200),
    entry("baby", new Date(2026, 11, 1, 12), 300),
    entry("mom", new Date(2026, 11, 9, 13), 500),
  ];

  it("periudhat: sot, nga e hëna, nga dita e parë e muajit", () => {
    expect(periodStart("week", now).getDate()).toBe(7);
    expect(periodStart("month", now).getDate()).toBe(1);
  });

  it("totali dhe mesatarja ndahen sipas personit dhe periudhës", () => {
    expect(mealStats(list, "baby", "day", now).total.kcal).toBe(100);
    const week = mealStats(list, "baby", "week", now);
    expect(week.total.kcal).toBe(300);
    expect(week.days).toBe(3);
    expect(week.perDay.kcal).toBe(100);
    expect(mealStats(list, "baby", "month", now).total.kcal).toBe(600);
    expect(mealStats(list, "mom", "day", now).total.kcal).toBe(500);
  });

  it("7 ditët e fundit, nga më e vjetra te sot", () => {
    const bars = last7Days(list, "baby", now);
    expect(bars).toHaveLength(7);
    expect(bars[6].kcal).toBe(100);
    expect(bars[5].kcal).toBe(200);
  });
});
