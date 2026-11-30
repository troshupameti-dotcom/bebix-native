/**
 * Recetat për të rriturit te skeda "Ushqim": shtatzëna sheh recetat e shtatzënisë (jo ato të bebit), para shtatzënisë
 * zgjidhet "për gruan / për burrin", dhe faqja e recetës fsheh pjesët e bebit. Tekstet e recetave janë PLACEHOLDER.
 */
import { button, fakeSupabase, renderScreen, setParams, visibleText } from "./helpers/screen";
import { act } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RecipesLibrary from "@/app/(main)/recipes/index";
import RecipeDetail from "@/app/(main)/recipes/[slug]";
import { AdultRecipes } from "@/components/recipes/AdultRecipes";
import { __resetChildrenStoreForTests } from "@/lib/children/store";
import { __resetRecipesForTests } from "@/lib/recipes/api";
import { __resetRecipeIndexForTests } from "@/lib/recipes/useRecipes";

const day = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const row = (slug: string, title: string, audience: string, forWhom: string[] = [], extra: Record<string, unknown> = {}) => ({
  slug, title, summary: "PLACEHOLDER", status: "published", updated_at: "2026-11-30T10:00:00Z", sort_order: 10,
  age_min_months: audience === "baby" ? 6 : 216, age_max_months: audience === "baby" ? 60 : 216, stage: "family",
  ingredients: [{ name: "PLACEHOLDER", amount: 100, unit: "g", food_key: null }], steps: ["PLACEHOLDER hapi"],
  allergens: [], diet_tags: [], nutrients: audience === "baby" ? ["iron"] : ["folate", "iron"], meal_types: ["lunch"],
  prep_minutes: 5, cook_minutes: 10, yield_note: "2 porcione", family_factor: 1, serve_by_age: {},
  choking_note: "", family_tip: "", audience, for_whom: forWhom, ...extra,
});
const ROWS = [
  row("preg-1", "PLACEHOLDER shtatzënia", "pregnancy", [], { choking_note: "PLACEHOLDER siguria" }),
  row("pre-w", "PLACEHOLDER për gruan", "preconception", ["woman"]),
  row("pre-m", "PLACEHOLDER për burrin", "preconception", ["man"]),
  row("pre-both", "PLACEHOLDER për të dy", "preconception", ["woman", "man"]),
];

async function pregnantChild() {
  __resetChildrenStoreForTests();
  await AsyncStorage.setItem(
    "bebix_children_v1",
    JSON.stringify({
      activeChildId: "c1",
      children: [{ id: "c1", ownerId: "o", name: null, birthDate: null, dueDate: day(120), photoPath: null, isFree: true, isLocked: false, isActive: true, createdAt: "" }],
      isPremium: false,
    }),
  );
}

const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
};

beforeEach(() => {
  __resetRecipesForTests();
  __resetRecipeIndexForTests();
  fakeSupabase().tables.recipes = ROWS;
});

describe("skeda Ushqim gjatë shtatzënisë", () => {
  it("del 'Receta për shtatzëninë' vetëm me recetat e shtatzënisë; 'Shiko recetat për bebe' hap bibliotekën", async () => {
    await pregnantChild();
    const r = await renderScreen(<RecipesLibrary />);
    await settle();
    let text = visibleText(r.root);
    expect(text).toContain("Receta për shtatzëninë");
    expect(text).toContain("PLACEHOLDER shtatzënia");
    expect(text).not.toContain("PLACEHOLDER për gruan");
    await act(async () => button(r.root, "Shiko recetat për bebe").props.onPress());
    text = visibleText(r.root);
    expect(text).toContain("Recetat për ty");
    expect(text).not.toContain("PLACEHOLDER shtatzënia");
  });
});

describe("para shtatzënisë", () => {
  it("'Për gruan' / 'Për burrin' filtrojnë; recetat për të dy dalin te të dyja", async () => {
    const r = await renderScreen(<AdultRecipes audience="preconception" onShowBaby={jest.fn()} padH={20} />);
    await settle();
    let text = visibleText(r.root);
    for (const s of ["Receta para shtatzënisë", "PLACEHOLDER për gruan", "PLACEHOLDER për burrin", "PLACEHOLDER për të dy"]) expect(text).toContain(s);
    await act(async () => button(r.root, "Për burrin").props.onPress());
    text = visibleText(r.root);
    expect(text).toContain("PLACEHOLDER për burrin");
    expect(text).toContain("PLACEHOLDER për të dy");
    expect(text).not.toContain("PLACEHOLDER për gruan");
  });

  it("pa receta të publikuara për të rriturit (vetëm të bebit, si sot): mesazh i qetë", async () => {
    fakeSupabase().tables.recipes = [row("baby-1", "PLACEHOLDER bebe", "baby")];
    const r = await renderScreen(<AdultRecipes audience="pregnancy" onShowBaby={jest.fn()} padH={20} />);
    await settle();
    expect(visibleText(r.root)).toContain("Recetat po i kontrollon një nutricioniste dhe do dalin këtu së shpejti.");
  });
});

describe("faqja e recetës për të rriturit", () => {
  it("lëndët ushqyese dhe 'Për sigurinë'; pa moshë, pa 'Shëno si ushqim' dhe pa planin e bebit", async () => {
    setParams({ slug: "preg-1" });
    const r = await renderScreen(<RecipeDetail />);
    await settle();
    const text = visibleText(r.root);
    for (const s of ["PLACEHOLDER shtatzënia", "Folat", "Hekur", "Për sigurinë", "PLACEHOLDER siguria"]) expect(text).toContain(s);
    expect(text).not.toContain("Shëno si ushqim");
    expect(text.some((s) => /nga 216|18 vjeç/.test(s))).toBe(false);
  });
});
