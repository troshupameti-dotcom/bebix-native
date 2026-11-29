/**
 * "Mëso", faza 3: zgjedhja e kartës sipas javës/muajit, pllakat pa vend bosh, shenjat e rrezikut sipas fazës,
 * koha e leximit, artikulli tjetër dhe leximi nga Supabase me kopjen për pa internet.
 * Tekstet këtu janë PLACEHOLDER, vetëm për testet (asnjë përmbajtje mjekësore).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- fabrikat e jest.mock ekzekutohen para importeve */
import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { learnProgress } from "@/lib/learn/dates";
import { learnCacheKey, loadLearnData, LEARN_FRESH_MS, LEARN_OFFLINE_MAX_MS } from "@/lib/learn/api";
import {
  categoryItems,
  nextInList,
  paragraphs,
  phaseOf,
  pickHero,
  pickLang,
  readingMinutes,
  riskGroups,
  sourcesOf,
  visibleCategories,
} from "@/lib/learn/select";
import { learnContentFromRow, riskSignFromRow, type LearnContentRow, type RiskSignRow } from "@/lib/learn/types";
import { __resetLearnMemoryForTests, useLearnData, type LearnDataState } from "@/lib/learn/useLearnData";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

// Supabase i rremë: kthen rreshtat e `db` (ose gabim kur `offline`), dhe mban mend çfarë u pyet.
const db: { content: LearnContentRow[]; risks: RiskSignRow[]; offline: boolean; calls: { table: string; langs: string[] }[] } = {
  content: [],
  risks: [],
  offline: false,
  calls: [],
};
jest.mock("@/lib/supabase/client", () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({
        in: (_col: string, langs: string[]) => ({
          order: async () => {
            db.calls.push({ table, langs });
            if (db.offline) return { data: null, error: { message: "Network request failed" } };
            const rows = table === "learn_content" ? db.content : db.risks;
            return { data: rows.filter((r) => langs.includes(r.lang ?? "sq")), error: null };
          },
        }),
      }),
    }),
  },
}));
jest.mock("@/lib/i18n/LanguageContext", () => ({ useLanguage: () => ({ lang: "sq", language: "sq" }) }));

let seq = 0;
const row = (p: Partial<LearnContentRow> & Pick<LearnContentRow, "kind">): LearnContentRow => ({
  id: `c${++seq}`,
  phase: "pregnancy",
  lang: "sq",
  week: null,
  month: null,
  title: `PLACEHOLDER ${p.kind} ${seq}`,
  summary: null,
  body: null,
  verdict: null,
  answer: null,
  why: null,
  ask_doctor: null,
  source: null,
  verified_by: null,
  sort_order: 0,
  ...p,
});
const risk = (p: Partial<RiskSignRow> & Pick<RiskSignRow, "level" | "sort_order">): RiskSignRow => ({
  id: `r${++seq}`,
  phase: "both",
  lang: "sq",
  text: `PLACEHOLDER rrezik ${seq}`,
  source: "CDC, ACOG",
  verified_by: null,
  ...p,
});

const WEEKS = [5, 6, 8, 10, 14, 16, 19, 20, 22, 24, 26].map((w, i) => row({ kind: "week", week: w, sort_order: i + 1 }));
const content = WEEKS.map(learnContentFromRow);
const TODAY = new Date(2026, 10, 26, 12, 0);
const dueForWeek = (w: number) => {
  const d = new Date(2026, 10, 26 + (40 - w) * 7);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const preg = (w: number) => learnProgress({ dueDate: dueForWeek(w) }, TODAY);

describe("karta kryesore", () => {
  it("java më e madhe ≤ e sotmja", () => {
    expect(pickHero(content, preg(24))?.week).toBe(24);
    expect(pickHero(content, preg(23))?.week).toBe(22);
    expect(pickHero(content, preg(40))?.week).toBe(26);
  });

  it("para javës së parë që ekziston: më e vogla", () => {
    expect(pickHero(content, preg(3))?.week).toBe(5);
  });

  it("pa asnjë javë të publikuar, ose në onboarding: asnjë kartë", () => {
    expect(pickHero([], preg(24))).toBeNull();
    expect(pickHero(content, { mode: "onboarding" })).toBeNull();
  });

  it("pas lindjes: muaji; pa muaj të publikuar s'ka kartë (javët s'përzihen)", () => {
    const p = learnProgress({ birthDate: "2026-09-20" }, TODAY); // muaji 2
    expect(p).toMatchObject({ mode: "postpartum", month: 2 });
    expect(pickHero(content, p)).toBeNull();
    const months = [1, 3].map((m) => learnContentFromRow(row({ kind: "month", phase: "postpartum", month: m })));
    expect(pickHero([...content, ...months], p)?.month).toBe(1);
  });
});

describe("pllakat dhe listat", () => {
  const normal = [
    row({ kind: "normal_or_not", sort_order: 2 }),
    row({ kind: "normal_or_not", sort_order: 1 }),
    row({ kind: "normal_or_not", phase: "both", sort_order: 3 }),
  ];
  const myths = [row({ kind: "myth_fact", verdict: "mit", sort_order: 1 })];
  const all = [...WEEKS, ...normal, ...myths].map(learnContentFromRow);

  it("lista sipas sort_order dhe fazës", () => {
    expect(categoryItems(all, "normal_or_not", "pregnancy").map((c) => c.sortOrder)).toEqual([1, 2, 3]);
    expect(categoryItems(all, "normal_or_not", "postpartum").map((c) => c.sortOrder)).toEqual([3]);
  });

  it("kategori pa asnjë artikull për fazën e sotme: pllaka fshihet", () => {
    expect(visibleCategories(all, "pregnancy")).toEqual(["normal_or_not", "myth_fact"]);
    expect(visibleCategories(all, "postpartum")).toEqual(["normal_or_not"]);
    expect(visibleCategories(content, "pregnancy")).toEqual([]);
  });

  it("artikulli tjetër: pas të fundit vjen i pari; vetëm një → s'ka", () => {
    const items = categoryItems(all, "normal_or_not", "pregnancy");
    expect(nextInList(items, items[0].id)?.id).toBe(items[1].id);
    expect(nextInList(items, items[2].id)?.id).toBe(items[0].id);
    expect(nextInList(categoryItems(all, "myth_fact", "pregnancy"), all.find((c) => c.kind === "myth_fact")!.id)).toBeNull();
    expect(nextInList(items, "s'ekziston")).toBeNull();
  });

  it("faza nga mënyra", () => {
    expect(phaseOf(preg(24))).toBe("pregnancy");
    expect(phaseOf(learnProgress({ birthDate: "2026-09-20" }, TODAY))).toBe("postpartum");
    expect(phaseOf({ mode: "onboarding" })).toBeNull();
  });
});

describe("shenjat e rrezikut", () => {
  const risks = [
    risk({ level: "emergency", sort_order: 2 }),
    risk({ level: "emergency", sort_order: 1 }),
    risk({ level: "doctor_today", sort_order: 1 }),
    risk({ level: "doctor_today", phase: "pregnancy", sort_order: 5, source: "NHS, Tommy's" }),
  ].map(riskSignFromRow);

  it("dy nivele, sipas radhës; shenja e shtatzënisë s'del pas lindjes", () => {
    const p = riskGroups(risks, "pregnancy");
    expect(p.emergency.map((r) => r.sortOrder)).toEqual([1, 2]);
    expect(p.doctorToday.map((r) => r.sortOrder)).toEqual([1, 5]);
    expect(riskGroups(risks, "postpartum").doctorToday.map((r) => r.sortOrder)).toEqual([1]);
  });

  it("burimet nga të dhënat, pa përsëritje", () => {
    const p = riskGroups(risks, "pregnancy");
    expect(sourcesOf([...p.emergency, ...p.doctorToday])).toEqual(["CDC", "ACOG", "NHS", "Tommy's"]);
    const pp = riskGroups(risks, "postpartum");
    expect(sourcesOf([...pp.emergency, ...pp.doctorToday])).toEqual(["CDC", "ACOG"]);
    expect(sourcesOf([{ source: null }, { source: " , " }])).toEqual([]);
  });
});

describe("gjuha", () => {
  it("anglisht kur ka tekst anglisht; përndryshe shqip", () => {
    const sq = learnContentFromRow(row({ kind: "myth_fact", verdict: "mit" }));
    const en = learnContentFromRow(row({ kind: "myth_fact", verdict: "mit", lang: "en" }));
    expect(pickLang([sq, en], "en")).toEqual([en]);
    expect(pickLang([sq], "en")).toEqual([sq]);
    expect(pickLang([sq, en], "sq")).toEqual([sq]);
  });
});

describe("leximi", () => {
  const words = (n: number) => Array.from({ length: n }, () => "fjalë").join(" ");
  const item = (body: string) => ({ title: "", summary: null, body, answer: null, why: null, askDoctor: null });

  it("200 fjalë në minutë, të paktën 1", () => {
    expect(readingMinutes(item(""))).toBe(1);
    expect(readingMinutes(item(words(200)))).toBe(1);
    expect(readingMinutes(item(words(201)))).toBe(2);
    expect(readingMinutes({ ...item(words(150)), answer: words(30), why: words(30) })).toBe(2);
  });

  it("paragrafët ndahen nga rreshtat bosh", () => {
    expect(paragraphs("A\n\nB\n \nC")).toEqual(["A", "B", "C"]);
    expect(paragraphs(null)).toEqual([]);
  });
});

describe("leximi nga Supabase dhe kopja në telefon", () => {
  const NOW = Date.UTC(2026, 10, 26, 12);
  const one = row({ kind: "myth_fact", verdict: "mit", sort_order: 1 });
  const two = row({ kind: "myth_fact", verdict: "fakt", sort_order: 2 });

  beforeEach(async () => {
    await AsyncStorage.clear();
    db.content = [one, two];
    db.risks = [risk({ level: "emergency", sort_order: 1 })];
    db.offline = false;
    db.calls = [];
  });

  it("me rrjet: lexon të dyja tabelat dhe ruan kopjen", async () => {
    const res = await loadLearnData("sq", { now: NOW });
    expect(res).toMatchObject({ fromCache: false, stale: false });
    expect(res.data.content.map((c) => c.id)).toEqual([one.id, two.id]);
    expect(res.data.risks).toHaveLength(1);
    expect(db.calls.map((c) => c.table).sort()).toEqual(["learn_content", "learn_risk_signs"]);
    expect(await AsyncStorage.getItem(learnCacheKey("sq"))).toContain(one.id);
  });

  it("brenda një dite: nga telefoni, pa rrjet; 'Provo prapë' shkon në rrjet", async () => {
    await loadLearnData("sq", { now: NOW });
    db.calls = [];
    expect(await loadLearnData("sq", { now: NOW + LEARN_FRESH_MS - 1 })).toMatchObject({ fromCache: true, stale: false });
    expect(db.calls).toHaveLength(0);
    await loadLearnData("sq", { now: NOW + 1000, force: true });
    expect(db.calls).toHaveLength(2);
  });

  it("artikulli i hequr nga publikimi zhduket edhe nga kopja sapo ka rrjet", async () => {
    await loadLearnData("sq", { now: NOW });
    db.content = [one];
    const res = await loadLearnData("sq", { now: NOW + LEARN_FRESH_MS });
    expect(res.data.content.map((c) => c.id)).toEqual([one.id]);
    db.offline = true;
    const offline = await loadLearnData("sq", { now: NOW + 2 * LEARN_FRESH_MS });
    expect(offline).toMatchObject({ fromCache: true, stale: true });
    expect(offline.data.content.map((c) => c.id)).toEqual([one.id]);
  });

  it("pa internet: kopja deri 14 ditë; më e vjetër → gabim; pa kopje → gabim", async () => {
    db.offline = true;
    await expect(loadLearnData("sq", { now: NOW })).rejects.toBeTruthy();
    db.offline = false;
    await loadLearnData("sq", { now: NOW });
    db.offline = true;
    expect(await loadLearnData("sq", { now: NOW + LEARN_OFFLINE_MAX_MS - 1 })).toMatchObject({ stale: true });
    await expect(loadLearnData("sq", { now: NOW + LEARN_OFFLINE_MAX_MS })).rejects.toBeTruthy();
  });

  it("kopje e prishur → injorohet", async () => {
    await AsyncStorage.setItem(learnCacheKey("sq"), "{prishur");
    expect(await loadLearnData("sq", { now: NOW })).toMatchObject({ fromCache: false });
    await AsyncStorage.setItem(learnCacheKey("sq"), JSON.stringify({ fetchedAt: NOW, content: "x" }));
    expect(await loadLearnData("sq", { now: NOW })).toMatchObject({ fromCache: false });
  });

  it("anglisht: pyet edhe shqip (rezervë)", async () => {
    await loadLearnData("en", { now: NOW });
    expect(db.calls.every((c) => c.langs.join() === "en,sq")).toBe(true);
    db.calls = [];
    await loadLearnData("sq", { now: NOW });
    expect(db.calls.every((c) => c.langs.join() === "sq")).toBe(true);
  });
});

describe("useLearnData", () => {
  let state: LearnDataState;
  function Probe() {
    state = useLearnData();
    return null;
  }
  const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });

  beforeEach(async () => {
    await AsyncStorage.clear();
    __resetLearnMemoryForTests();
    db.content = [row({ kind: "myth_fact", verdict: "mit", sort_order: 1 })];
    db.risks = [];
    db.calls = [];
  });

  it("pa rrjet dhe pa kopje: 'error'; 'Provo prapë' me rrjet: 'ready'", async () => {
    db.offline = true;
    let r!: TestRenderer.ReactTestRenderer;
    await act(async () => { r = TestRenderer.create(React.createElement(Probe)); });
    await settle();
    expect(state.status).toBe("error");
    expect(state.data).toBeNull();
    db.offline = false;
    await act(async () => { state.reload(); });
    await settle();
    expect(state.status).toBe("ready");
    expect(state.data?.content).toHaveLength(1);
    act(() => r.unmount());
  });

  it("me të dhëna në ekran, rifreskimi pa rrjet s'i fshin (vetëm 'stale')", async () => {
    db.offline = false;
    let r!: TestRenderer.ReactTestRenderer;
    await act(async () => { r = TestRenderer.create(React.createElement(Probe)); });
    await settle();
    expect(state.status).toBe("ready");
    db.offline = true;
    await AsyncStorage.clear(); // as kopje në telefon
    await act(async () => { state.reload(); });
    await settle();
    expect(state).toMatchObject({ status: "ready", stale: true });
    expect(state.data?.content).toHaveLength(1);
    act(() => r.unmount());
  });
});
