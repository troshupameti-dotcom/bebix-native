/**
 * "Mëso", faza 4: skeda te Komuniteti dhe kreu (rrethi, karta e javës, pllakat, "Shenjat e rrezikut" gjithmonë aty).
 * Tekstet e bazës këtu janë PLACEHOLDER, vetëm për testet (asnjë përmbajtje mjekësore).
 */
import { fakeSupabase, renderScreen, visibleText, button } from "./helpers/screen";
import { act } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CommunityScreen from "@/app/(main)/community/index";
import { LearnHome } from "@/components/learn/LearnHome";
import { __resetChildrenStoreForTests } from "@/lib/children/store";
import { __resetLearnMemoryForTests } from "@/lib/learn/useLearnData";
import { toYmd } from "@/lib/learn/dates";
import type { LearnContentRow } from "@/lib/learn/types";

const now = new Date();
const day = (n: number, months = 0) => toYmd(new Date(now.getFullYear(), now.getMonth() + months, now.getDate() + n));

async function setChild(c: { dueDate?: string | null; birthDate?: string | null } | null) {
  __resetChildrenStoreForTests();
  await AsyncStorage.setItem(
    "bebix_children_v1",
    JSON.stringify({
      activeChildId: c ? "c1" : null,
      children: c
        ? [{ id: "c1", ownerId: "o", name: "Bebi", birthDate: c.birthDate ?? null, dueDate: c.dueDate ?? null, photoPath: null, isFree: true, isLocked: false, isActive: true, createdAt: "" }]
        : [],
      isPremium: false,
    }),
  );
  await AsyncStorage.setItem("bebix_app_state_v3", JSON.stringify({ profile: { babyName: c ? "Bebi" : "" } }));
}

const row = (p: Partial<LearnContentRow> & Pick<LearnContentRow, "id" | "kind" | "title">): LearnContentRow => ({
  phase: "pregnancy", lang: "sq", week: null, month: null, summary: null, body: null, verdict: null, answer: null,
  why: null, ask_doctor: null, source: null, verified_by: null, sort_order: 0, ...p,
});
const CONTENT = [
  row({ id: "w22", kind: "week", week: 22, title: "PLACEHOLDER java 22" }),
  row({ id: "w24", kind: "week", week: 24, title: "PLACEHOLDER java 24", summary: "PLACEHOLDER përmbledhje", body: "PLACEHOLDER tekst" }),
  row({ id: "w26", kind: "week", week: 26, title: "PLACEHOLDER java 26" }),
  row({ id: "n1", kind: "normal_or_not", title: "PLACEHOLDER normale" }),
  row({ id: "m1", kind: "myth_fact", verdict: "mit", title: "PLACEHOLDER mit" }),
];

const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
};
const press = (root: Parameters<typeof button>[0], label: string) => act(async () => { button(root, label).props.onPress(); });

beforeEach(() => {
  __resetLearnMemoryForTests();
});

describe("kreu i Mësos gjatë shtatzënisë", () => {
  it("java 24: rrethi, edhe 16 javë, karta e javës 24, pllakat dhe rreziku; butonat hapin faqet", async () => {
    await setChild({ dueDate: day(112) });
    fakeSupabase().tables.learn_content = CONTENT;
    fakeSupabase().tables.learn_risk_signs = [];
    const open = { article: jest.fn(), category: jest.fn(), risk: jest.fn() };
    const r = await renderScreen(<LearnHome onOpenArticle={open.article} onOpenCategory={open.category} onOpenRisk={open.risk} />);
    await settle();
    const text = visibleText(r.root);
    for (const s of ["JAVA", "24", "nga 40", "Edhe 16 javë", "PLACEHOLDER java 24", "PLACEHOLDER përmbledhje", "Lexo · 1 min", "Normale apo jo?", "Mit apo fakt", "Shenjat e rrezikut"]) {
      expect(text).toContain(s);
    }
    expect(text).not.toContain("PLACEHOLDER java 22");
    await press(r.root, "Lexo · 1 min");
    expect(open.article).toHaveBeenCalledWith("w24");
    await press(r.root, "Mit apo fakt");
    expect(open.category).toHaveBeenCalledWith("myth_fact");
    await press(r.root, "Shenjat e rrezikut");
    expect(open.risk).toHaveBeenCalled();
  });

  it("pa asnjë artikull të publikuar: mesazh i qetë, pa pllaka bosh; rreziku mbetet", async () => {
    await setChild({ dueDate: day(112) });
    fakeSupabase().tables.learn_content = [];
    fakeSupabase().tables.learn_risk_signs = [];
    const r = await renderScreen(<LearnHome onOpenArticle={jest.fn()} onOpenCategory={jest.fn()} onOpenRisk={jest.fn()} />);
    await settle();
    const text = visibleText(r.root);
    expect(text).toContain("Artikujt vijnë së shpejti.");
    expect(text).not.toContain("Normale apo jo?");
    expect(text).not.toContain("Mit apo fakt");
    expect(text).toContain("Shenjat e rrezikut");
  });

  it("pa internet dhe pa kopje: 'S'u ngarkua. Provo prapë.'; me rrjet, 'Provo prapë' e sjell kartën", async () => {
    await setChild({ dueDate: day(112) });
    const r = await renderScreen(<LearnHome onOpenArticle={jest.fn()} onOpenCategory={jest.fn()} onOpenRisk={jest.fn()} />);
    await settle();
    expect(visibleText(r.root)).toContain("S'u ngarkua. Provo prapë.");
    expect(visibleText(r.root)).toContain("Shenjat e rrezikut");
    fakeSupabase().tables.learn_content = CONTENT;
    fakeSupabase().tables.learn_risk_signs = [];
    await press(r.root, "Provo prapë");
    await settle();
    expect(visibleText(r.root)).toContain("PLACEHOLDER java 24");
  });
});

describe("pas lindjes dhe pa data", () => {
  it("muaji 3: MUAJI, nga 12, edhe 9 muaj; javët s'dalin si kartë", async () => {
    await setChild({ birthDate: day(-2, -3) });
    fakeSupabase().tables.learn_content = CONTENT;
    fakeSupabase().tables.learn_risk_signs = [];
    const r = await renderScreen(<LearnHome onOpenArticle={jest.fn()} onOpenCategory={jest.fn()} onOpenRisk={jest.fn()} />);
    await settle();
    const text = visibleText(r.root);
    for (const s of ["MUAJI", "3", "nga 12", "Edhe 9 muaj", "Shenjat e rrezikut"]) expect(text).toContain(s);
    expect(text.some((s) => s.startsWith("PLACEHOLDER java"))).toBe(false);
  });

  it("pa fëmijë/data: 'Kur pritet bebja?' dhe rreziku", async () => {
    await setChild(null);
    fakeSupabase().tables.learn_content = [];
    fakeSupabase().tables.learn_risk_signs = [];
    const r = await renderScreen(<LearnHome onOpenArticle={jest.fn()} onOpenCategory={jest.fn()} onOpenRisk={jest.fn()} />);
    await settle();
    expect(visibleText(r.root)).toContain("Kur pritet bebja?");
    expect(visibleText(r.root)).toContain("Shenjat e rrezikut");
  });
});

describe("skeda te Komuniteti", () => {
  it("'Mëso' është e fundit; e hap kreun pa kërkim; 'Për ty' e kthen rrjedhën", async () => {
    await setChild({ dueDate: day(112) });
    fakeSupabase().tables.learn_content = [];
    fakeSupabase().tables.learn_risk_signs = [];
    const r = await renderScreen(<CommunityScreen />);
    await settle();
    const tabs = r.root.findAll((n) => n.props.accessibilityRole === "tab", { deep: false }).map((n) => visibleText(n).join(""));
    expect(tabs[tabs.length - 1]).toBe("Mëso");
    expect(visibleText(r.root).some((s) => s.startsWith("⌨"))).toBe(true);

    await press(r.root, "Mëso");
    await settle();
    let text = visibleText(r.root);
    expect(text).toContain("Shenjat e rrezikut");
    expect(text).toContain("JAVA");
    expect(text.some((s) => s.startsWith("⌨"))).toBe(false);

    await press(r.root, tabs[0]);
    await settle();
    text = visibleText(r.root);
    expect(text).not.toContain("Shenjat e rrezikut");
    expect(text.some((s) => s.startsWith("⌨"))).toBe(true);
  });
});
