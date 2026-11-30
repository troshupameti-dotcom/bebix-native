/**
 * "Mëso", faza 5: lista e kategorisë, artikulli në tri pamje, shenjat e rrezikut dhe numri i mjekut.
 * Tekstet e bazës këtu janë PLACEHOLDER, vetëm për testet (asnjë përmbajtje mjekësore).
 */
import { fakeSupabase, renderScreen, visibleText, button, router, setParams } from "./helpers/screen";
import { act } from "react-test-renderer";
import { Linking, TextInput } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CategoryScreen from "@/app/(main)/community/learn/[kind]";
import ArticleScreen from "@/app/(main)/community/learn/article/[id]";
import RiskScreen from "@/app/(main)/community/learn/risk";
import { __resetChildrenStoreForTests } from "@/lib/children/store";
import { __resetLearnMemoryForTests } from "@/lib/learn/useLearnData";
import { toYmd } from "@/lib/learn/dates";
import type { LearnContentRow, RiskSignRow } from "@/lib/learn/types";

const now = new Date();
const day = (n: number) => toYmd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));

async function pregnantChild() {
  __resetChildrenStoreForTests();
  await AsyncStorage.setItem(
    "bebix_children_v1",
    JSON.stringify({
      activeChildId: "c1",
      children: [{ id: "c1", ownerId: "o", name: "Bebi", birthDate: null, dueDate: day(112), photoPath: null, isFree: true, isLocked: false, isActive: true, createdAt: "" }],
      isPremium: false,
    }),
  );
  await AsyncStorage.setItem("bebix_app_state_v3", JSON.stringify({ profile: { babyName: "Bebi" } }));
}

const row = (p: Partial<LearnContentRow> & Pick<LearnContentRow, "id" | "kind" | "title">): LearnContentRow => ({
  phase: "both", lang: "sq", week: null, month: null, summary: null, body: null, verdict: null, answer: null,
  why: null, ask_doctor: null, source: null, verified_by: null, sort_order: 0, ...p,
});
const risk = (p: Partial<RiskSignRow> & Pick<RiskSignRow, "id" | "level" | "text">): RiskSignRow => ({
  phase: "both", lang: "sq", source: null, verified_by: null, sort_order: 0, ...p,
});

const CONTENT = [
  row({ id: "m1", kind: "myth_fact", verdict: "mit", sort_order: 2, title: "PLACEHOLDER mit i dytë", answer: "PLACEHOLDER përgjigje", why: "PLACEHOLDER pse", source: "NHS" }),
  row({ id: "m2", kind: "myth_fact", verdict: "fakt", sort_order: 1, title: "PLACEHOLDER fakt i parë" }),
  row({ id: "n1", kind: "normal_or_not", title: "PLACEHOLDER normale", answer: "PLACEHOLDER po", ask_doctor: "PLACEHOLDER pyet", verified_by: "PLACEHOLDER Dr." }),
  row({ id: "w24", kind: "week", phase: "pregnancy", week: 24, title: "PLACEHOLDER java 24", body: "PLACEHOLDER paragrafi 1\n\nPLACEHOLDER paragrafi 2" }),
];

const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
};
const press = (root: Parameters<typeof button>[0], label: string) => act(async () => { button(root, label).props.onPress(); });

let openURL: jest.SpyInstance;
beforeEach(async () => {
  __resetLearnMemoryForTests();
  openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await pregnantChild();
  fakeSupabase().tables.learn_content = CONTENT;
  fakeSupabase().tables.learn_risk_signs = [];
});
afterEach(() => openURL.mockRestore());

describe("lista e kategorisë", () => {
  it("Mit apo fakt: renditja sipas sort_order, etiketat MIT/FAKT, prekja hap artikullin", async () => {
    setParams({ kind: "myth_fact" });
    const r = await renderScreen(<CategoryScreen />);
    await settle();
    const text = visibleText(r.root);
    expect(text).toContain("Mit apo fakt");
    expect(text.indexOf("PLACEHOLDER fakt i parë")).toBeLessThan(text.indexOf("PLACEHOLDER mit i dytë"));
    expect(text).toContain("MIT");
    expect(text).toContain("FAKT");
    expect(text).not.toContain("PLACEHOLDER normale");
    await press(r.root, "PLACEHOLDER mit i dytë");
    expect(router().push).toHaveBeenCalledWith("/community/learn/article/m1");
  });

  it("pa artikuj: mesazh i qetë", async () => {
    fakeSupabase().tables.learn_content = [];
    setParams({ kind: "normal_or_not" });
    const r = await renderScreen(<CategoryScreen />);
    await settle();
    expect(visibleText(r.root)).toContain("Artikujt vijnë së shpejti.");
  });
});

describe("artikulli", () => {
  it("Mit apo fakt: çelësi, përgjigja, PSE, burimi; pa 'Pyet mjekun' dhe 'Verifikuar' kur s'ka; tjetri kthehet te i pari", async () => {
    setParams({ id: "m1" });
    const r = await renderScreen(<ArticleScreen />);
    await settle();
    const text = visibleText(r.root);
    for (const s of ["MIT APO FAKT", "PLACEHOLDER mit i dytë", "MIT", "FAKT", "PLACEHOLDER përgjigje", "PSE", "PLACEHOLDER pse", "NHS", "Informim i përgjithshëm, jo këshillë mjekësore."]) {
      expect(text).toContain(s);
    }
    expect(text).not.toContain("PYET MJEKUN NËSE");
    expect(text.some((s) => s.startsWith("Verifikuar nga"))).toBe(false);
    expect(r.root.findAll((n) => n.props.accessibilityLabel === "Përgjigja: mit", { deep: false }).length).toBe(1);
    // m1 është i fundit sipas renditjes: "tjetri" është i pari (m2).
    await press(r.root, "Artikulli tjetër");
    expect(router().replace).toHaveBeenCalledWith("/community/learn/article/m2");
  });

  it("Normale apo jo?: pa çelës; 'Pyet mjekun nëse' dhe 'Verifikuar nga'; vetëm një artikull, pa 'tjetër'", async () => {
    setParams({ id: "n1" });
    const r = await renderScreen(<ArticleScreen />);
    await settle();
    const text = visibleText(r.root);
    for (const s of ["NORMALE APO JO?", "PLACEHOLDER po", "PYET MJEKUN NËSE", "PLACEHOLDER pyet", "Verifikuar nga: PLACEHOLDER Dr."]) expect(text).toContain(s);
    expect(text).not.toContain("MIT");
    expect(text).not.toContain("Artikulli tjetër");
  });

  it("java: 'JAVA 24', paragrafët veç e veç, pa 'tjetër'", async () => {
    setParams({ id: "w24" });
    const r = await renderScreen(<ArticleScreen />);
    await settle();
    const text = visibleText(r.root);
    for (const s of ["JAVA 24", "PLACEHOLDER java 24", "PLACEHOLDER paragrafi 1", "PLACEHOLDER paragrafi 2"]) expect(text).toContain(s);
    expect(text).not.toContain("Artikulli tjetër");
  });

  it("artikull që s'është (më) i publikuar: s'shfaqet asgjë prej tij", async () => {
    setParams({ id: "i-hequr" });
    const r = await renderScreen(<ArticleScreen />);
    await settle();
    expect(visibleText(r.root)).toContain("Ky artikull nuk gjendet më.");
  });
});

describe("shenjat e rrezikut", () => {
  const RISKS = [
    risk({ id: "e1", level: "emergency", text: "PLACEHOLDER urgjencë", source: "CDC", sort_order: 1 }),
    risk({ id: "d1", level: "doctor_today", text: "PLACEHOLDER sot", source: "NHS, CDC" }),
    risk({ id: "p1", level: "emergency", phase: "postpartum", text: "PLACEHOLDER pas lindjes" }),
  ];

  it("dy nivelet, vetëm për fazën e sotme; burimet nga baza; 'Thirr urgjencën · 112' thërret 112", async () => {
    fakeSupabase().tables.learn_risk_signs = RISKS;
    const r = await renderScreen(<RiskScreen />);
    await settle();
    const text = visibleText(r.root);
    for (const s of ["Shenjat e rrezikut", "Thirr urgjencën menjëherë", "PLACEHOLDER urgjencë", "Thirr mjekun sot", "PLACEHOLDER sot", "Burimi: CDC, NHS", "Thirr mjekun tënd", "Thirr urgjencën · 112"]) {
      expect(text).toContain(s);
    }
    expect(text).not.toContain("PLACEHOLDER pas lindjes");
    await press(r.root, "Thirr urgjencën · 112");
    expect(openURL).toHaveBeenCalledWith("tel:112");
  });

  it("pa internet: 'Provo prapë', por 'Thirr mjekun tënd' mbetet", async () => {
    delete fakeSupabase().tables.learn_content;
    delete fakeSupabase().tables.learn_risk_signs;
    const r = await renderScreen(<RiskScreen />);
    await settle();
    expect(visibleText(r.root)).toContain("S'u ngarkua. Provo prapë.");
    expect(visibleText(r.root)).toContain("Thirr mjekun tënd");
  });

  it("numri i mjekut: herën e parë kërkohet dhe ruhet vetëm në telefon; pastaj thërret direkt", async () => {
    const r = await renderScreen(<RiskScreen />);
    await settle();
    expect(visibleText(r.root)).toContain("Lista vjen së shpejti.");
    await press(r.root, "Thirr mjekun tënd");
    expect(visibleText(r.root)).toContain("Numri i mjekut tënd");
    const input = () => r.root.findAll((n) => n.type === TextInput, { deep: false })[0];

    await act(async () => { input().props.onChangeText("12"); });
    await press(r.root, "Ruaj dhe thirr");
    expect(visibleText(r.root)).toContain("Shkruaj një numër telefoni të saktë.");
    expect(openURL).not.toHaveBeenCalled();

    await act(async () => { input().props.onChangeText("044 123 456"); });
    await press(r.root, "Ruaj dhe thirr");
    await settle();
    expect(openURL).toHaveBeenCalledWith("tel:044123456");
    expect(visibleText(r.root)).toContain("Mjeku: 044123456");
    expect(JSON.parse((await AsyncStorage.getItem("bebix_learn_v1:guest")) ?? "{}").doctorPhone).toBe("044123456");

    await press(r.root, "Thirr mjekun tënd");
    expect(openURL).toHaveBeenCalledTimes(2);
    expect(visibleText(r.root)).not.toContain("Numri i mjekut tënd");
  });

  it("'Ndrysho' hap numrin e ruajtur; 'Hiq numrin' e fshin", async () => {
    await AsyncStorage.setItem("bebix_learn_v1:guest", JSON.stringify({ doctorPhone: "+38344111222" }));
    const r = await renderScreen(<RiskScreen />);
    await settle();
    expect(visibleText(r.root)).toContain("Mjeku: +38344111222");
    await press(r.root, "Ndrysho");
    expect(r.root.findAll((n) => n.type === TextInput, { deep: false })[0].props.value).toBe("+38344111222");
    await press(r.root, "Hiq numrin");
    await settle();
    expect(visibleText(r.root).some((s) => s.startsWith("Mjeku:"))).toBe(false);
    expect(JSON.parse((await AsyncStorage.getItem("bebix_learn_v1:guest")) ?? "{}").doctorPhone).toBeNull();
    expect(openURL).not.toHaveBeenCalled();
  });
});
